import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Plus, MapPin, Building2, Eye, Pencil, Trash2, Upload, FileSpreadsheet, Check, RefreshCw } from "lucide-react";
import { Contractor } from "../../types";

interface DirectoryTabProps {
  contractors: Contractor[];
  filteredContractors: Contractor[];
  showAddForm: boolean;
  setShowAddForm: (show: boolean) => void;
  newConForm: {
    taxcode: string;
    orgfullname: string;
    shortname: string;
    main_province: string;
    primary_field: string;
    avg_bid_value: number;
    keywords_raw: string;
  };
  setNewConForm: React.Dispatch<React.SetStateAction<{
    taxcode: string;
    orgfullname: string;
    shortname: string;
    main_province: string;
    primary_field: string;
    avg_bid_value: number;
    keywords_raw: string;
  }>>;
  fields: string[];
  provinces: string[];
  handleAddContractorSubmit: (e: React.FormEvent) => Promise<void>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterField: string;
  setFilterField: (f: string) => void;
  filterProvince: string;
  setFilterProvince: (p: string) => void;
  setSelectedContractorDetail: (c: Contractor | null) => void;
  formatVND: (num: number) => string;
  editingTaxcode: string | null;
  setEditingTaxcode: (t: string | null) => void;
  startEditContractor: (c: Contractor) => void;
  handleDeleteContractor: (taxcode: string) => Promise<void>;
  loadDatabase: () => Promise<void>;
  triggerNotification: (type: "success" | "error", text: string) => void;
}

export function DirectoryTab(props: DirectoryTabProps) {
  const {
    contractors,
    filteredContractors,
    showAddForm,
    setShowAddForm,
    newConForm,
    setNewConForm,
    fields,
    provinces,
    handleAddContractorSubmit,
    searchQuery,
    setSearchQuery,
    filterField,
    setFilterField,
    filterProvince,
    setFilterProvince,
    setSelectedContractorDetail,
    formatVND,
    editingTaxcode,
    setEditingTaxcode,
    startEditContractor,
    handleDeleteContractor,
    loadDatabase,
    triggerNotification,
  } = props;

  const [showCsvSection, setShowCsvSection] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);
  const [parsedItems, setParsedItems] = React.useState<any[]>([]);
  const [overwriteOnConflict, setOverwriteOnConflict] = React.useState(true);
  const [importLoading, setImportLoading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Helper utility to parse RFC-compliant CSV text
  const parseCSV = (text: string) => {
    const result: string[][] = [];
    let row: string[] = [];
    let currentVal = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (inQuotes) {
        if (char === '"') {
          if (nextChar === '"') {
            currentVal += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          currentVal += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          row.push(currentVal.trim());
          currentVal = '';
        } else if (char === '\n' || char === '\r') {
          row.push(currentVal.trim());
          currentVal = '';
          if (row.length > 0 && row.some(cell => cell !== '')) {
            result.push(row);
          }
          row = [];
          if (char === '\r' && nextChar === '\n') {
            i++;
          }
        } else {
          currentVal += char;
        }
      }
    }
    if (currentVal || row.length > 0) {
      row.push(currentVal.trim());
      if (row.some(cell => cell !== '')) {
        result.push(row);
      }
    }
    return result;
  };

  // Maps parsed rows to contractor structure using simple column heuristic headers
  const processCsvData = (csvRows: string[][]) => {
    if (csvRows.length < 2) return [];

    const headers = csvRows[0].map(h => h.toLowerCase().trim());
    const headerMap: { [key: string]: number } = {};

    headers.forEach((h, index) => {
      if (h.includes("mã số thuế") || h.includes("mst") || h === "taxcode" || h.includes("tax_code")) {
        headerMap.taxcode = index;
      } else if (h.includes("tên nhà thầu") || h.includes("tên công ty") || h === "orgfullname" || h.includes("full_name") || h.includes("name")) {
        headerMap.orgfullname = index;
      } else if (h.includes("viết tắt") || h === "shortname" || h.includes("short_name")) {
        headerMap.shortname = index;
      } else if (h.includes("tỉnh") || h.includes("thành phố") || h === "main_province" || h.includes("province")) {
        headerMap.main_province = index;
      } else if (h.includes("lĩnh vực") || h.includes("ngành") || h === "primary_field" || h.includes("field")) {
        headerMap.primary_field = index;
      } else if (h.includes("giá thầu") || h.includes("vốn") || h === "avg_bid_value" || h.includes("value") || h.includes("price")) {
        headerMap.avg_bid_value = index;
      } else if (h.includes("từ khóa") || h.includes("thế mạnh") || h === "keywords" || h.includes("tags")) {
        headerMap.keywords = index;
      }
    });

    const records = [];
    for (let i = 1; i < csvRows.length; i++) {
      const row = csvRows[i];
      if (row.length === 0 || row.join("").trim() === "") continue;

      const tIdx = headerMap.taxcode !== undefined ? headerMap.taxcode : 0;
      const nIdx = headerMap.orgfullname !== undefined ? headerMap.orgfullname : 1;
      const sIdx = headerMap.shortname !== undefined ? headerMap.shortname : 2;
      const pIdx = headerMap.main_province !== undefined ? headerMap.main_province : 3;
      const fIdx = headerMap.primary_field !== undefined ? headerMap.primary_field : 4;
      const vIdx = headerMap.avg_bid_value !== undefined ? headerMap.avg_bid_value : 5;
      const kIdx = headerMap.keywords !== undefined ? headerMap.keywords : 6;

      const rawTaxcode = row[tIdx] ? row[tIdx].replace(/['"\s-]/g, '') : '';
      const rawFullname = row[nIdx] ? row[nIdx].trim() : '';

      if (!rawTaxcode || !rawFullname) continue; // skip row lacking taxcode/fullname

      const shortname = row[sIdx] ? row[sIdx].trim() : rawFullname.substring(0, 15);
      const main_province = row[pIdx] ? row[pIdx].trim() : 'Thành phố Hà Nội';
      const primary_field = row[fIdx] ? row[fIdx].trim() : 'Xây lắp';
      
      let avg_bid_value = 20000000000;
      if (row[vIdx]) {
        const valueNum = parseInt(row[vIdx].replace(/[^0-9]/g, ''), 10);
        if (!isNaN(valueNum)) avg_bid_value = valueNum;
      }

      const keywords = row[kIdx]
        ? row[kIdx].split(/[;,]/).map((k: string) => k.trim()).filter(Boolean)
        : ["đấu thầu"];

      records.push({
        taxcode: rawTaxcode,
        orgfullname: rawFullname,
        shortname,
        main_province,
        primary_field,
        avg_bid_value,
        keywords
      });
    }

    return records;
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleSelectedFile(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleSelectedFile(file);
  };

  const handleSelectedFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      triggerNotification("error", "Vui lòng chọn hoặc thả file định dạng .csv");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) {
        triggerNotification("error", "File CSV không chứa dữ liệu hoặc không đọc được");
        return;
      }
      try {
        const rows = parseCSV(text);
        const mapped = processCsvData(rows);
        if (mapped.length === 0) {
          triggerNotification("error", "Không bóc tách được dữ liệu nhà thầu hợp lệ nào từ file. Kiểm tra cấu trúc file CSV.");
          return;
        }
        setParsedItems(mapped);
        triggerNotification("success", `Đã trích xuất phát hiện ${mapped.length} hồ sơ nhà thầu từ file!`);
      } catch (err) {
        triggerNotification("error", "Gặp lỗi trong quá trình phân tách cấu trúc file CSV");
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  const triggerBulkImport = async () => {
    if (parsedItems.length === 0) return;
    setImportLoading(true);

    const payload = parsedItems.map(item => ({
      ...item,
      overwrite: overwriteOnConflict
    }));

    try {
      const res = await fetch("/api/bulk-import-contractors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractors: payload })
      });
      const result = await res.json();
      if (result.success) {
        triggerNotification("success", result.message);
        setParsedItems([]);
        setShowCsvSection(false);
        loadDatabase();
      } else {
        triggerNotification("error", result.message || "Bị lỗi khi gửi khối dữ liệu lên máy chủ.");
      }
    } catch (err) {
      triggerNotification("error", "Đã xảy ra lỗi kết nối mạng với API nhập khối.");
    } finally {
      setImportLoading(false);
    }
  };

  const downloadSampleCSV = () => {
    const content = [
      "Mã số thuế,Tên nhà thầu,Tên viết tắt,Tỉnh thành,Lĩnh vực hoạt động,Giá thầu trung bình,Từ khóa phân tích",
      "0102030405,Tổng Công ty Xây dựng Kiến trúc Việt,Kiến trúc Việt,Thành phố Hà Nội,Xây lắp,75000000000,\"cầu đường, bêtông, cao tốc\"",
      "0304050607,Công ty cổ phần Thiết bị Y tế Thành Đô,Y tế Thành Đô,Thành phố Hồ Chí Minh,Y tế,35000000000,\"vật tư y tế, phòng mổ, xquang\"",
      "0405060708,Công ty CP Kiến tạo Đô thị Đà Nẵng,Kiến tạo Đà Nẵng,Thành phố Đà Nẵng,Tư vấn,12000000000,\"giám sát, quy hoạch, thẩm tra\""
    ].join("\n");

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "mau_danh_sach_nha_thau.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center p-0.5 gap-4 mb-5 border-b border-white/5 pb-4">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2 text-white">
              <Search className="w-5 h-5 text-cyan-400" />
              <span>Danh Sách Nhà Thầu Hệ Thống</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">Tìm kiếm, lọc thông tin và chẩn đoán hồ sơ thầu</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setShowCsvSection(false);
                if (showAddForm && editingTaxcode) {
                  setEditingTaxcode(null);
                  setNewConForm({
                    taxcode: "",
                    orgfullname: "",
                    shortname: "",
                    main_province: "Thành phố Hà Nội",
                    primary_field: "Xây lắp",
                    avg_bid_value: 50000000000,
                    keywords_raw: "cầu, đường, trường học"
                  });
                } else {
                  setShowAddForm(!showAddForm);
                  if (!showAddForm) {
                    setEditingTaxcode(null);
                    setNewConForm({
                      taxcode: "",
                      orgfullname: "",
                      shortname: "",
                      main_province: "Thành phố Hà Nội",
                      primary_field: "Xây lắp",
                      avg_bid_value: 50000000000,
                      keywords_raw: "cầu, đường, trường học"
                    });
                  }
                }
              }}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition shadow shadow-cyan-500/10 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{editingTaxcode ? "Hủy sửa & Thêm mới" : "Thêm Nhà Thầu"}</span>
            </button>

            <button
              onClick={() => {
                setShowAddForm(false);
                setShowCsvSection(!showCsvSection);
              }}
              className={`font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 border ${
                showCsvSection 
                  ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/30" 
                  : "bg-slate-800 hover:bg-slate-700 text-slate-100 border-white/5"
              }`}
            >
              <Upload className="w-4 h-4 text-cyan-400" />
              <span>Nhập file CSV</span>
            </button>
          </div>
        </div>

        {/* CSV Import Panel */}
        <AnimatePresence>
          {showCsvSection && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-slate-950/60 border border-white/10 p-5 rounded-xl mb-6 overflow-hidden space-y-4 shadow-inner"
            >
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-2 border-b border-white/5">
                <h4 className="text-xs font-black uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4.5 h-4.5 text-cyan-400" />
                  <span>Nhập khẩu dữ liệu hàng loạt từ file CSV</span>
                </h4>
                <button
                  type="button"
                  onClick={downloadSampleCSV}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 hover:underline cursor-pointer"
                >
                  📥 Tải file CSV cấu trúc mẫu
                </button>
              </div>

              {/* Drag and Drop Zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl py-8 px-5 text-center cursor-pointer transition-all ${
                  dragOver
                    ? "border-cyan-400 bg-cyan-500/5 shadow-[0_0_15px_rgba(34,211,238,0.1)]"
                    : "border-white/10 hover:border-white/20 bg-slate-900/40"
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".csv"
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                <p className="text-xs text-slate-200 font-medium">
                  Kéo thả file CSV của bạn vào đây hoặc <span className="text-cyan-400 hover:underline font-bold">chọn file từ máy tính</span>
                </p>
                <p className="text-[10px] text-slate-500 mt-1">Hệ thống hỗ trợ tự nhận diện tiêu đề cột song ngữ (Việt/Anh)</p>
              </div>

              {/* Preview table & settings */}
              {parsedItems.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4 pt-2"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-300 bg-slate-900/60 rounded-xl p-3.5 border border-white/5 gap-2">
                    <span className="font-medium text-slate-400">
                      💡 Phát hiện <strong className="text-cyan-400 text-sm font-black">{parsedItems.length}</strong> dòng nhà thầu hợp lệ:
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={overwriteOnConflict}
                        onChange={(e) => setOverwriteOnConflict(e.target.checked)}
                        className="rounded border-white/15 bg-slate-950 text-cyan-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5"
                      />
                      <span className="text-[11px] font-bold text-slate-300">Ghi đè/Cập nhật thông tin nếu trùng Mã số thuế</span>
                    </label>
                  </div>

                  {/* Scroller table */}
                  <div className="max-h-56 overflow-y-auto border border-white/5 rounded-xl text-xs bg-slate-950/80">
                    <table className="w-full text-left border-collapse">
                      <thead className="sticky top-0 bg-slate-900 border-b border-white/5 text-slate-400 text-[10px] font-black uppercase tracking-wider">
                        <tr>
                          <th className="p-2.5">Mã số thuế</th>
                          <th className="p-2.5">Tên nhà thầu</th>
                          <th className="p-2.5">Tỉnh thành chính</th>
                          <th className="p-2.5">Lĩnh vực chính</th>
                          <th className="p-2.5 text-right">Vốn trung bình</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 font-sans">
                        {parsedItems.map((item, index) => (
                          <tr key={index} className="hover:bg-white/5 transition duration-150">
                            <td className="p-2.5 font-mono text-cyan-300 text-[11px]">{item.taxcode}</td>
                            <td className="p-2.5 font-bold text-slate-200 truncate max-w-[200px]" title={item.orgfullname}>{item.shortname || item.orgfullname}</td>
                            <td className="p-2.5 text-slate-400">{item.main_province}</td>
                            <td className="p-2.5 text-slate-400">
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">
                                {item.primary_field}
                              </span>
                            </td>
                            <td className="p-2.5 text-right text-emerald-400 font-mono text-[11px] font-black">{formatVND(item.avg_bid_value)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Submit actions */}
                  <div className="flex justify-end gap-2.5 pt-3 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => setParsedItems([])}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                    >
                      Xóa danh sách tạm
                    </button>
                    <button
                      type="button"
                      onClick={triggerBulkImport}
                      disabled={importLoading}
                      className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {importLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang nạp dữ liệu...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Lưu vào CSDL ({parsedItems.length} nhà thầu)</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sub Add Form dialog box */}
        <AnimatePresence>
          {showAddForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleAddContractorSubmit}
              className="bg-slate-950/60 border border-white/10 p-5 rounded-xl mb-6 overflow-hidden space-y-4 shadow-inner"
            >
              <h4 className="text-xs font-black uppercase tracking-widest text-cyan-400 pb-2 border-b border-white/5">
                {editingTaxcode ? `✏️ Chỉnh sửa thông tin Nhà thầu: ${newConForm.shortname || newConForm.orgfullname}` : "✨ Khởi tạo Đăng ký Nhà thầu mới"}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Mã số thuế
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full p-2.5 bg-slate-900/80 border border-white/10 text-xs text-white rounded-lg focus:border-cyan-500 outline-none"
                    placeholder="Mã số thuế 10 số"
                    value={newConForm.taxcode}
                    onChange={e => setNewConForm({ ...newConForm, taxcode: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Tên viết tắt (Shortname)
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full p-2.5 bg-slate-900/80 border border-white/10 text-xs text-white rounded-lg focus:border-cyan-500 outline-none"
                    placeholder="Ví dụ: ĐẠI VIỆT"
                    value={newConForm.shortname}
                    onChange={e => setNewConForm({ ...newConForm, shortname: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Tên Doanh nghiệp đầy đủ
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full p-2.5 bg-slate-900/80 border border-white/10 text-xs text-white rounded-lg focus:border-cyan-500 outline-none"
                    placeholder="Ví dụ: Công ty TNHH Cơ khí Đại Việt"
                    value={newConForm.orgfullname}
                    onChange={e => setNewConForm({ ...newConForm, orgfullname: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Địa bàn hoạt động chính
                  </label>
                  <select
                    className="w-full p-2.5 bg-slate-900/80 border border-white/10 text-xs text-slate-200 rounded-lg focus:border-cyan-500 outline-none cursor-pointer"
                    value={newConForm.main_province}
                    onChange={e => setNewConForm({ ...newConForm, main_province: e.target.value })}
                  >
                    {provinces.map(p => (
                      <option key={p} value={p} className="bg-slate-950 text-slate-200">{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Lĩnh vực hoạt động chủ đạo
                  </label>
                  <select
                    className="w-full p-2.5 bg-slate-900/80 border border-white/10 text-xs text-slate-200 rounded-lg focus:border-cyan-500 outline-none cursor-pointer"
                    value={newConForm.primary_field}
                    onChange={e => setNewConForm({ ...newConForm, primary_field: e.target.value })}
                  >
                    {fields.map(f => (
                      <option key={f} value={f} className="bg-slate-950 text-slate-200">{f}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Quy mô bình quân bình quân (VND)
                  </label>
                  <input
                    type="number"
                    className="w-full p-2.5 bg-slate-900/80 border border-white/10 text-xs text-white rounded-lg focus:border-cyan-500 outline-none"
                    value={newConForm.avg_bid_value}
                    onChange={e => setNewConForm({ ...newConForm, avg_bid_value: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    Từ khóa đặc trưng (phân cách bằng dấu phẩy)
                  </label>
                  <input
                    type="text"
                    className="w-full p-2.5 bg-slate-900/80 border border-white/10 text-xs text-white rounded-lg focus:border-cyan-500 outline-none"
                    placeholder="cầu, đường, điện lực..."
                    value={newConForm.keywords_raw}
                    onChange={e => setNewConForm({ ...newConForm, keywords_raw: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingTaxcode(null);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                >
                  {editingTaxcode ? "Cập nhật thông tin" : "Đăng ký và Huấn luyện"}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {/* Search query input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              className="w-full pl-9 pr-4 py-2.5 bg-slate-950/60 border border-white/5 outline-none rounded-xl text-xs text-white placeholder-slate-500 focus:border-cyan-500 transition duration-200"
              placeholder="Tìm kiếm theo tên, MST..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filter Field dropdown */}
          <select
            className="p-2.5 bg-slate-950/60 border border-white/5 outline-none rounded-xl text-xs text-slate-300 focus:border-cyan-500 cursor-pointer"
            value={filterField}
            onChange={e => setFilterField(e.target.value)}
          >
            <option value="all" className="bg-slate-950 text-slate-300">Tất cả Lĩnh Vực</option>
            {fields.map(f => (
              <option key={f} value={f} className="bg-slate-950 text-slate-200">{f}</option>
            ))}
          </select>

          {/* Filter Province drop */}
          <select
            className="p-2.5 bg-slate-950/60 border border-white/5 outline-none rounded-xl text-xs text-slate-300 focus:border-cyan-500 cursor-pointer"
            value={filterProvince}
            onChange={e => setFilterProvince(e.target.value)}
          >
            <option value="all" className="bg-slate-950 text-slate-300">Tất cả các Tỉnh thành</option>
            {provinces.map(p => (
              <option key={p} value={p} className="bg-slate-950 text-slate-200">{p}</option>
            ))}
          </select>
        </div>

        {/* Directory list of details */}
        <div className="space-y-3.5">
          {filteredContractors.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              Không tìm thấy nhà thầu nào khớp với bộ lọc tìm kiếm.
            </div>
          ) : (
            filteredContractors.map(c => {
              const winRate = ((c.wins / (c.total_exp || 1)) * 100).toFixed(0);
              return (
                <div
                  key={c.taxcode}
                  className="border border-white/5 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition duration-300 bg-slate-950/40 hover:bg-slate-900/50 hover:border-cyan-500/25"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-white text-sm md:text-base">
                        {c.orgfullname}
                      </h4>
                      <span className="font-mono text-[10px] bg-slate-900 text-cyan-400 border border-cyan-500/10 px-2 py-0.5 rounded">
                        MST: {c.taxcode}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-400 mt-2 flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                        {c.main_province}
                      </span>
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-500" />
                        {c.primary_field}
                      </span>
                      <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-bold px-2.5 py-0.5 rounded text-[10px]">
                        Hợp đồng trung bình: {formatVND(c.avg_bid_value)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                      {c.keywords.map(kw => (
                        <span key={kw} className="text-[10px] bg-slate-950/50 border border-white/5 text-slate-400 px-2.5 py-0.5 rounded-md font-mono">
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 border-t border-white/5 md:border-t-0 pt-3 md:pt-0 justify-between md:justify-end">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-0.5">Hiệu suất thắng</div>
                      <div className="text-base font-black text-emerald-400 font-mono">
                        {winRate}% <span className="text-slate-500 font-normal text-xs font-sans">({c.wins} wins / {c.total_exp} thầu)</span>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedContractorDetail(c);
                        }}
                        className="p-2.5 bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-slate-950 border border-cyan-500/20 rounded-xl transition duration-300 cursor-pointer"
                        title="Xem chi tiết lịch sử đấu thầu"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          startEditContractor(c);
                        }}
                        className="p-2.5 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-slate-950 border border-amber-500/20 rounded-xl transition duration-300 cursor-pointer"
                        title="Sửa hồ sơ nhà thầu"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          handleDeleteContractor(c.taxcode);
                        }}
                        className="p-2.5 bg-red-500/10 hover:bg-red-500 text-red-500/90 hover:text-slate-950 border border-red-500/20 rounded-xl transition duration-300 cursor-pointer"
                        title="Xóa nhà thầu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
