import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { INITIAL_CONTRACTORS, BID_FIELDS, VIETNAMESE_PROVINCES, Contractor } from "./src/data/dauthau_seed";
import { extractFeaturesAndPredict, recommendTopContractors, TenderInput } from "./src/lib/predictor";

// Ensure environment variables are loaded
dotenv.config();

// In-memory array to persist contractors while server is running.
let contractorsDatabase: Contractor[] = [...INITIAL_CONTRACTORS];

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = 3000;

  // --- API API ROUTES FIRST ---

  // Get list of contractors
  app.get("/api/contractors", (req, res) => {
    try {
      res.json({
        success: true,
        contractors: contractorsDatabase,
        fields: BID_FIELDS,
        provinces: VIETNAMESE_PROVINCES
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Get specific contractor details & history
  app.get("/api/contractors/:taxcode", (req, res) => {
    try {
      const { taxcode } = req.params;
      const contractor = contractorsDatabase.find(c => c.taxcode === taxcode);
      if (!contractor) {
        res.status(404).json({ success: false, message: "Không tìm thấy nhà thầu này" });
        return;
      }
      res.json({ success: true, contractor });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Predict specific contractor probability
  app.post("/api/predict", (req, res) => {
    try {
      const { tender, taxcode } = req.body as { tender: TenderInput; taxcode: string };
      if (!tender || !taxcode) {
        res.status(400).json({ success: false, message: "Thiếu dữ liệu thầu hoặc mã số thuế" });
        return;
      }

      const contractor = contractorsDatabase.find(c => c.taxcode === taxcode);
      if (!contractor) {
        res.status(404).json({ success: false, message: "Không tìm thấy nhà thầu" });
        return;
      }

      const prediction = extractFeaturesAndPredict(tender, contractor);
      res.json({ success: true, prediction });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Batch recommend top contractors for a specific tender
  app.post("/api/recommend", (req, res) => {
    try {
      const { tender, topN } = req.body as { tender: TenderInput; topN?: number };
      if (!tender) {
        res.status(400).json({ success: false, message: "Thiếu thông tin gói thầu" });
        return;
      }

      const recommendations = recommendTopContractors(tender, contractorsDatabase, topN || 10);
      res.json({
        success: true,
        recommendations: recommendations.map(r => ({
          rank: r.rank,
          taxcode: r.contractor.taxcode,
          contractor_name: r.contractor.orgfullname,
          shortname: r.contractor.shortname,
          primary_field: r.contractor.primary_field,
          main_province: r.contractor.main_province,
          p_participation: r.p_participation,
          p_win: r.p_win
        }))
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Adding a new custom contractor dynamically to simulated database
  app.post("/api/add-contractor", (req, res) => {
    try {
      const { orgfullname, shortname, taxcode, main_province, primary_field, avg_bid_value, keywords } = req.body;
      if (!orgfullname || !taxcode || !main_province || !primary_field) {
        res.status(400).json({ success: false, message: "Vui lòng nhập đầy đủ MST, Tên nhà thầu, Tỉnh thành chính và Lĩnh vực hoạt động chính" });
        return;
      }

      // Check duplicate
      const exists = contractorsDatabase.some(c => c.taxcode === taxcode);
      if (exists) {
        res.status(400).json({ success: false, message: `Mã số thuế ${taxcode} đã tồn tại trong hệ thống` });
        return;
      }

      const newContractor: Contractor = {
        taxcode,
        orgfullname,
        shortname: shortname || orgfullname.substring(0, 15),
        main_province,
        primary_field,
        avg_bid_value: Number(avg_bid_value) || 20000000000,
        total_exp: 1,
        wins: 0,
        keywords: keywords || ["đầu thầu"],
        history: [
          {
            id: `new-${Date.now()}`,
            bid_name: `Hợp đồng khởi dựng của ${orgfullname}`,
            investfield: primary_field,
            provincename: main_province,
            opendate: new Date().toISOString().split("T")[0],
            bidwiningprice: Number(avg_bid_value) || 20000000000,
            is_winner: false
          }
        ]
      };

      contractorsDatabase.push(newContractor);
      res.json({ success: true, message: "Đã thêm nhà thầu thành công!", contractor: newContractor });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Bulk import multiple contractors from CSV data
  app.post("/api/bulk-import-contractors", (req, res) => {
    try {
      const { contractors } = req.body;
      if (!Array.isArray(contractors)) {
        res.status(400).json({ success: false, message: "Dữ liệu gửi lên không đúng định dạng JSON Array" });
        return;
      }

      let addedCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;

      for (const item of contractors) {
        const { taxcode, orgfullname, shortname, main_province, primary_field, avg_bid_value, keywords, overwrite } = item;
        
        // Skip records without required unique fields
        if (!taxcode || !orgfullname) {
          skippedCount++;
          continue;
        }

        const cleanTaxcode = String(taxcode).trim();
        const existingIndex = contractorsDatabase.findIndex(c => c.taxcode === cleanTaxcode);

        if (existingIndex !== -1) {
          if (overwrite) {
            // Overwrite existing record fields
            const existing = contractorsDatabase[existingIndex];
            contractorsDatabase[existingIndex] = {
              ...existing,
              orgfullname: String(orgfullname).trim(),
              shortname: String(shortname || existing.shortname || orgfullname).trim().substring(0, 20),
              main_province: String(main_province || existing.main_province || "Thành phố Hà Nội").trim(),
              primary_field: String(primary_field || existing.primary_field || "Xây lắp").trim(),
              avg_bid_value: Number(avg_bid_value) || existing.avg_bid_value || 20000000000,
              keywords: Array.isArray(keywords) 
                ? keywords 
                : (keywords ? String(keywords).split(",").map((k: string) => k.trim()).filter(Boolean) : existing.keywords)
            };
            updatedCount++;
          } else {
            skippedCount++;
          }
        } else {
          // Register fresh contractor
          const newContractor: Contractor = {
            taxcode: cleanTaxcode,
            orgfullname: String(orgfullname).trim(),
            shortname: String(shortname || orgfullname).trim().substring(0, 20),
            main_province: String(main_province || "Thành phố Hà Nội").trim(),
            primary_field: String(primary_field || "Xây lắp").trim(),
            avg_bid_value: Number(avg_bid_value) || 20000000000,
            total_exp: 1,
            wins: 0,
            keywords: Array.isArray(keywords)
              ? keywords
              : (keywords ? String(keywords).split(",").map((k: string) => k.trim()).filter(Boolean) : ["đấu thầu"]),
            history: [
              {
                id: `new-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                bid_name: `Hợp đồng khởi dựng của ${String(orgfullname).trim()}`,
                investfield: String(primary_field || "Xây lắp").trim(),
                provincename: String(main_province || "Thành phố Hà Nội").trim(),
                opendate: new Date().toISOString().split("T")[0],
                bidwiningprice: Number(avg_bid_value) || 20000000000,
                is_winner: false
              }
            ]
          };
          contractorsDatabase.push(newContractor);
          addedCount++;
        }
      }

      res.json({
        success: true,
        message: `Đã nhập khẩu thành công! Thêm mới: ${addedCount}, Cập nhật: ${updatedCount}, Bỏ qua: ${skippedCount}`,
        statistics: { addedCount, updatedCount, skippedCount }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Delete a contractor from database
  app.delete("/api/contractors/:taxcode", (req, res) => {
    try {
      const { taxcode } = req.params;
      const index = contractorsDatabase.findIndex(c => c.taxcode === taxcode);
      if (index === -1) {
        res.status(404).json({ success: false, message: "Không tìm thấy nhà thầu" });
        return;
      }
      contractorsDatabase.splice(index, 1);
      res.json({ success: true, message: "Đã xóa nhà thầu thành công!" });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Update contractor details (including possible taxcode edit)
  app.put("/api/contractors/:taxcode", (req, res) => {
    try {
      const { taxcode } = req.params; // old taxcode
      const { newTaxcode, orgfullname, shortname, main_province, primary_field, avg_bid_value, keywords } = req.body;
      
      const index = contractorsDatabase.findIndex(c => c.taxcode === taxcode);
      if (index === -1) {
        res.status(404).json({ success: false, message: "Không tìm thấy nhà thầu để cập nhật" });
        return;
      }

      if (!orgfullname || !main_province || !primary_field) {
        res.status(400).json({ success: false, message: "Vui lòng nhập đầy đủ Tên nhà thầu, Tỉnh thành chính và Lĩnh vực hoạt động" });
        return;
      }

      const checkTaxcode = newTaxcode || taxcode;
      if (checkTaxcode !== taxcode) { // taxcode is changing
        const exists = contractorsDatabase.some(c => c.taxcode === checkTaxcode);
        if (exists) {
          res.status(400).json({ success: false, message: `Mã số thuế ${checkTaxcode} đã bị trùng lắp với nhà thầu khác` });
          return;
        }
      }

      const contractor = contractorsDatabase[index];
      contractor.taxcode = checkTaxcode;
      contractor.orgfullname = orgfullname;
      contractor.shortname = shortname || orgfullname.substring(0, 15);
      contractor.main_province = main_province;
      contractor.primary_field = primary_field;
      contractor.avg_bid_value = Number(avg_bid_value) || contractor.avg_bid_value;
      if (keywords) {
        contractor.keywords = Array.isArray(keywords) ? keywords : keywords.split(",").map((k: string) => k.trim());
      }

      res.json({ success: true, message: "Đã cập nhật thông tin nhà thầu thành công!", contractor });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Check structure for Gemini API configuration without burning rate limit quotas
  app.get("/api/gemini-status", (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim() === "" || apiKey === "undefined" || apiKey.includes("your-key-here")) {
      res.json({ success: true, active: false });
    } else {
      res.json({ success: true, active: true });
    }
  });

  // AI-Powered Title extraction via server-side Gemini SDK (Lazy-initiated for API Safety)
  app.post("/api/analyze-title", async (req, res) => {
    const { bid_name } = req.body;
    if (!bid_name) {
      res.status(400).json({ success: false, message: "Yêu cầu cung cấp tên gói thầu" });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.json({
        success: false,
        error_type: "MISSING_KEY",
        message: "Gemini API key chưa được cấu hình. Bạn hãy cấu hình GEMINI_API_KEY trong Tab Settings > Secrets."
      });
      return;
    }

    try {
      // Lazy construction of GoogleGenAI SDK client with dynamic standard user-agent header
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      const promptMsg = `Bạn là một chuyên gia đấu thầu tại Việt Nam. Hãy đọc tên gói thầu tiếng Việt sau và phân tích cấu trúc của nó thành JSON.
Tên gói thầu: "${bid_name}"

Hãy suy luận:
1. Lĩnh vực chính (investfield): Chọn 1 trong số ["Xây lắp", "Hàng hóa", "Tư vấn", "Phi tư vấn", "Y tế"] dựa trên các từ khóa:
 - "Xây dựng", "thi công", "nâng cấp", "phá dỡ", "sửa chữa" -> "Xây lắp"
 - "Mua sắm", "cung cấp thiết bị", "trang bị", "vật tư", "máy tính" -> "Hàng hóa"
 - "Tư vấn", "thiết kế", "giám sát", "đánh giá", "lập quy hoạch" -> "Tư vấn"
 - "Thu gom rác", "bảo vệ", "vệ sinh", "chăm sóc cây", "vận hành dịch vụ" -> "Phi tư vấn"
 - "Thuốc", "vắc-xin", "dược phẩm", "thiết bị y tế bệnh viện", "kháng sinh" -> "Y tế"
2. Địa danh / Tỉnh thành Việt Nam (provincename): Trực tiếp suy luận từ các địa danh có trong tên (ví dụ: thành phố lớn, tên tỉnh lỵ, quận huyện thuộc tỉnh nào, "Đà Nẵng" -> "Thành phố Đà Nẵng", "Linh Đàm/Hà Nội" -> "Thành phố Hà Nội", v.v.). Trả về 1 trong 63 tỉnh thành Việt Nam (tên chuẩn xác đầy đủ). Nếu không phát hiện ra địa điểm nào, hãy chọn "Thành phố Hà Nội" hoặc "Thành phố Hồ Chí Minh" tùy ngữ cảnh.
3. Giá trị thầu dự kiến (price): Nếu trong tiêu đề có con số tiền (ví dụ: "gói thầu 10 tỷ" -> 10000000000, "trị giá 500tr" -> 500000000), còn không suy luận một con số ngẫu nhiên nhưng hợp lý quy mô dựa trên loại dự án (trường học thường 15-50 tỷ, cầu lớn vài trăm tỷ, mua sắm máy chủ 5-15 tỷ, khảo sát tư vấn thiết kế 500 triệu - 3 tỷ). Trả về dạng SỐ.
4. Ghi chú (confidence_note) giải thích rõ ràng lý do phân loại trong một câu học thuật ngắn gọn bằng tiếng Việt.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptMsg,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              investfield: {
                type: Type.STRING,
                description: "Primary bidding field. Options: Xây lắp, Hàng hóa, Tư vấn, Phi tư vấn, Y tế"
              },
              provincename: {
                type: Type.STRING,
                description: "Fully formatted Vietnamese province name from the 63 formal provinces (e.g., 'Thành phố Đà Nẵng', 'Thỉnh Quảng Nam')"
              },
              price: {
                type: Type.NUMBER,
                description: "Predicted estimated bid value in Vietnamese Dong (VNĐ)"
              },
              confidence_note: {
                type: Type.STRING,
                description: "Short explanation statement by AI in Vietnamese"
              }
            },
            required: ["investfield", "provincename", "price", "confidence_note"]
          }
        }
      });

      const text = response.text || "{}";
      const parsed = JSON.parse(text);

      res.json({
        success: true,
        data: parsed
      });
    } catch (apiError: any) {
      console.warn("Gemini Title Extraction Call Failed. Using local NLP heuristic fallback:", apiError.message);
      
      const lowercaseName = bid_name.toLowerCase();
      let investfield = "Xây lắp";
      if (
        lowercaseName.includes("thuốc") ||
        lowercaseName.includes("vắc-xin") ||
        lowercaseName.includes("vac") ||
        lowercaseName.includes("dược") ||
        lowercaseName.includes("y tế") ||
        lowercaseName.includes("kháng sinh") ||
        lowercaseName.includes("bệnh viện") ||
        lowercaseName.includes("trang thiết bị y tế")
      ) {
        investfield = "Y tế";
      } else if (
        lowercaseName.includes("tư vấn") ||
        lowercaseName.includes("thiết kế") ||
        lowercaseName.includes("giám sát") ||
        lowercaseName.includes("đánh giá") ||
        lowercaseName.includes("quy hoạch") ||
        lowercaseName.includes("khảo sát") ||
        lowercaseName.includes("thẩm tra")
      ) {
        investfield = "Tư vấn";
      } else if (
        lowercaseName.includes("thu gom rác") ||
        lowercaseName.includes("bảo vệ") ||
        lowercaseName.includes("vệ sinh") ||
        lowercaseName.includes("chăm sóc") ||
        lowercaseName.includes("vận hành") ||
        lowercaseName.includes("vận chuyển") ||
        lowercaseName.includes("phi tư vấn") ||
        lowercaseName.includes("bảo trì")
      ) {
        investfield = "Phi tư vấn";
      } else if (
        lowercaseName.includes("mua sắm") ||
        lowercaseName.includes("cung cấp thiết bị") ||
        lowercaseName.includes("trang bị") ||
        lowercaseName.includes("vật tư") ||
        lowercaseName.includes("máy tính") ||
        lowercaseName.includes("bàn ghế") ||
        lowercaseName.includes("thiết bị") ||
        lowercaseName.includes("hàng hóa") ||
        lowercaseName.includes("phần mềm")
      ) {
        investfield = "Hàng hóa";
      }

      // Detect provinces from common list
      const provinces = [
        "Thành phố Hà Nội", "Thành phố Hồ Chí Minh", "Thành phố Đà Nẵng", 
        "Thành phố Hải Phòng", "Thành phố Cần Thơ", "Tỉnh Quảng Ninh",
        "Tỉnh Nghệ An", "Tỉnh Thanh Hóa", "Tỉnh Khánh Hòa", "Tỉnh Lâm Đồng",
        "Tỉnh Đồng Nai", "Tỉnh Bình Dương", "Tỉnh Bà Rịa - Vũng Tàu", "Tỉnh Long An",
        "Tỉnh Thừa Thiên Huế", "Tỉnh Bình Định", "Tỉnh Quảng Nam", "Tỉnh Gia Lai",
        "Tỉnh Đắk Lắk", "Tỉnh Kiên Giang", "Tỉnh An Giang", "Tỉnh Quảng Bình",
        "Tỉnh Quảng Trị", "Tỉnh Thừa Thiên - Huế", "Tỉnh Hà Giang", "Tỉnh Phú Thọ"
      ];
      let provincename = "Thành phố Hà Nội";
      for (const prov of provinces) {
        const cleanProv = prov.replace(/^(Thành phố|Tỉnh)\s+/i, "").toLowerCase();
        if (lowercaseName.includes(cleanProv)) {
          provincename = prov;
          break;
        }
      }

      // Estimate Price in VNĐ based on matches and standards
      let price = 25000000000;
      const bilMatch = lowercaseName.match(/(\d+(?:\.\d+)?)\s*(?:tỷ|tỉ)/);
      const milMatch = lowercaseName.match(/(\d+(?:\.\d+)?)\s*(?:triệu|tr)/);
      if (bilMatch) {
        price = parseFloat(bilMatch[1]) * 1000000000;
      } else if (milMatch) {
        price = parseFloat(milMatch[1]) * 1000000;
      } else {
        if (investfield === "Xây lắp") price = 35000000000;
        else if (investfield === "Hàng hóa") price = 15000000000;
        else if (investfield === "Y tế") price = 18000000000;
        else if (investfield === "Tư vấn") price = 1500000000;
        else if (investfield === "Phi tư vấn") price = 5000000000;
      }

      res.json({
        success: true,
        data: {
          investfield,
          provincename,
          price,
          confidence_note: `⚠️ Kênh phân tích thông minh Gemini API bận hoặc bị vượt hạn mức (429 Quota Exceeded). Hệ thống đã kích hoạt cơ chế phân tích từ khóa nội bộ (Local Broad-Match Heuristics) để suy luận cấu trúc thầu nhanh chóng.`
        }
      });
    }
  });


  // --- VITE MIDDLEWARE OR STATIC SERVING ---

  if (process.env.NODE_ENV !== "production") {
    // Development Mode: Connect Vite Dev server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode: Serve built files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bidding Prediction fullstack server successfully running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
