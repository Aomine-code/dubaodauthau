export interface BidHistory {
  id: string;
  bid_name: string;
  investfield: string;
  provincename: string;
  opendate: string; // YYYY-MM-DD
  bidwiningprice: number; // VNĐ
  is_winner: boolean;
}

export interface Contractor {
  taxcode: string;
  orgfullname: string;
  shortname: string;
  main_province: string;
  primary_field: string;
  avg_bid_value: number; // VNĐ
  total_exp: number; // total history bids count
  wins: number; // count of win bids
  keywords: string[]; // key strength keywords
  history: BidHistory[];
}

export const VIETNAMESE_PROVINCES: string[] = [
  "Thành phố Hà Nội",
  "Thành phố Hồ Chí Minh",
  "Thành phố Đà Nẵng",
  "Thành phố Hải Phòng",
  "Thành phố Cần Thơ",
  "Tỉnh Hà Giang",
  "Tỉnh Cao Bằng",
  "Tỉnh Bắc Kạn",
  "Tỉnh Tuyên Quang",
  "Tỉnh Lào Cai",
  "Tỉnh Điện Biên",
  "Tỉnh Lai Châu",
  "Tỉnh Sơn La",
  "Tỉnh Yên Bái",
  "Tỉnh Hoà Bình",
  "Tỉnh Thái Nguyên",
  "Tỉnh Lạng Sơn",
  "Tỉnh Quảng Ninh",
  "Tỉnh Bắc Giang",
  "Tỉnh Phú Thọ",
  "Tỉnh Vĩnh Phúc",
  "Tỉnh Bắc Ninh",
  "Tỉnh Hải Dương",
  "Tỉnh Hưng Yên",
  "Tỉnh Thái Bình",
  "Tỉnh Hà Nam",
  "Tỉnh Nam Định",
  "Tỉnh Ninh Bình",
  "Tỉnh Thanh Hóa",
  "Tỉnh Nghệ An",
  "Tỉnh Hà Tĩnh",
  "Tỉnh Quảng Bình",
  "Tỉnh Quảng Trị",
  "Tỉnh Thừa Thiên Huế",
  "Tỉnh Quảng Nam",
  "Tỉnh Quảng Ngãi",
  "Tỉnh Bình Định",
  "Tỉnh Phú Yên",
  "Tỉnh Khánh Hòa",
  "Tỉnh Ninh Thuận",
  "Tỉnh Bình Thuận",
  "Tỉnh Kon Tum",
  "Tỉnh Gia Lai",
  "Tỉnh Đắk Lắk",
  "Tỉnh Đắk Nông",
  "Tỉnh Lâm Đồng",
  "Tỉnh Bình Phước",
  "Tỉnh Tây Ninh",
  "Tỉnh Bình Dương",
  "Tỉnh Đồng Nai",
  "Tỉnh Bà Rịa - Vũng Tàu",
  "Tỉnh Long An",
  "Tỉnh Tiền Giang",
  "Tỉnh Bến Tre",
  "Tỉnh Trà Vinh",
  "Tỉnh Vĩnh Long",
  "Tỉnh Đồng Tháp",
  "Tỉnh An Giang",
  "Tỉnh Kiên Giang",
  "Tỉnh Hậu Giang",
  "Tỉnh Sóc Trăng",
  "Tỉnh Bạc Liêu",
  "Tỉnh Cà Mau"
];

export const BID_FIELDS: string[] = [
  "Xây lắp",
  "Hàng hóa",
  "Tư vấn",
  "Phi tư vấn",
  "Y tế"
];

export const INITIAL_CONTRACTORS: Contractor[] = [
  {
    taxcode: "0100100234",
    orgfullname: "Tổng Công ty Cổ phần Xuất nhập khẩu và Xây dựng Việt Nam (VINACONEX)",
    shortname: "VINACONEX",
    main_province: "Thành phố Hà Nội",
    primary_field: "Xây lắp",
    avg_bid_value: 350000000000,
    total_exp: 28,
    wins: 14,
    keywords: ["cầu", "đường", "trường học", "điện", "chung cư", "hạ tầng"],
    history: [
      {
        id: "vc-01",
        bid_name: "Xây dựng cầu vượt nút giao Chùa Bộc - Phạm Ngọc Thạch",
        investfield: "Xây lắp",
        provincename: "Thành phố Hà Nội",
        opendate: "2025-01-10",
        bidwiningprice: 150000000000,
        is_winner: true
      },
      {
        id: "vc-02",
        bid_name: "Thi công đường cao tốc Bắc Nam đoạn Diễn Châu - Bãi Vọt",
        investfield: "Xây lắp",
        provincename: "Tỉnh Nghệ An",
        opendate: "2025-03-22",
        bidwiningprice: 850000000000,
        is_winner: true
      },
      {
        id: "vc-03",
        bid_name: "Xây dựng Trường Tiểu học Dịch Vọng A cơ sở mới",
        investfield: "Xây lắp",
        provincename: "Thành phố Hà Nội",
        opendate: "2025-05-18",
        bidwiningprice: 45000000000,
        is_winner: true
      },
      {
        id: "vc-04",
        bid_name: "Nút giao thông lập thể đường sắt và đường bộ Quốc lộ 5",
        investfield: "Xây lắp",
        provincename: "Tỉnh Hải Dương",
        opendate: "2025-08-05",
        bidwiningprice: 240000000000,
        is_winner: false
      },
      {
        id: "vc-05",
        bid_name: "Xây dựng nhà ga hành khách sân bay quốc tế Long Thành",
        investfield: "Xây lắp",
        provincename: "Tỉnh Đồng Nai",
        opendate: "2025-11-12",
        bidwiningprice: 450000000000,
        is_winner: false
      }
    ]
  },
  {
    taxcode: "0300381532",
    orgfullname: "Công ty Cổ phần Xây dựng Coteccons",
    shortname: "Cotecccons",
    main_province: "Thành phố Hồ Chí Minh",
    primary_field: "Xây lắp",
    avg_bid_value: 480000000000,
    total_exp: 24,
    wins: 10,
    keywords: ["nhà cao tầng", "chung cư", "phần mềm", "nhà máy", "hạ tầng"],
    history: [
      {
        id: "cc-01",
        bid_name: "Xây dựng tòa tháp văn phòng và thương mại Landmark 81 Phú Mỹ Hưng",
        investfield: "Xây lắp",
        provincename: "Thành phố Hồ Chí Minh",
        opendate: "2025-02-14",
        bidwiningprice: 650000000000,
        is_winner: true
      },
      {
        id: "cc-02",
        bid_name: "Xây dựng nhà máy Lego công nghệ cao Giai đoạn 1",
        investfield: "Xây lắp",
        provincename: "Tỉnh Bình Dương",
        opendate: "2025-06-30",
        bidwiningprice: 980000000000,
        is_winner: true
      },
      {
        id: "cc-03",
        bid_name: "Xây dựng cầu Thủ Thiêm 4 nối Quận 2 và Quận 7",
        investfield: "Xây lắp",
        provincename: "Thành phố Hồ Chí Minh",
        opendate: "2025-09-12",
        bidwiningprice: 350000000000,
        is_winner: false
      },
      {
        id: "cc-04",
        bid_name: "Thi công tổ phức hợp chung cư cao cấp Thảo Điền",
        investfield: "Xây lắp",
        provincename: "Thành phố Hồ Chí Minh",
        opendate: "2025-12-05",
        bidwiningprice: 520000000000,
        is_winner: true
      }
    ]
  },
  {
    taxcode: "0314227845",
    orgfullname: "Tập đoàn Đèo Cả (Deo Ca Group)",
    shortname: "Tập đoàn Đèo Cả",
    main_province: "Tỉnh Phú Yên",
    primary_field: "Xây lắp",
    avg_bid_value: 620000000000,
    total_exp: 19,
    wins: 11,
    keywords: ["cầu", "đường", "hầm xuyên núi", "cao tốc", "đèo dốc"],
    history: [
      {
        id: "dc-01",
        bid_name: "Đào hầm đường bộ xuyên đèo Hải Vân 3",
        investfield: "Xây lắp",
        provincename: "Thành phố Đà Nẵng",
        opendate: "2025-03-01",
        bidwiningprice: 1200000000000,
        is_winner: true
      },
      {
        id: "dc-02",
        bid_name: "Xây dựng cầu dây văng Mỹ Thuận 2 và đường dẫn hai đầu cầu",
        investfield: "Xây lắp",
        provincename: "Tỉnh Vĩnh Long",
        opendate: "2025-05-15",
        bidwiningprice: 450000000000,
        is_winner: true
      },
      {
        id: "dc-03",
        bid_name: "Thi công tuyến đường ven biển đoạn qua tỉnh Phú Yên",
        investfield: "Xây lắp",
        provincename: "Tỉnh Phú Yên",
        opendate: "2025-08-20",
        bidwiningprice: 310000000000,
        is_winner: true
      },
      {
        id: "dc-04",
        bid_name: "Thi công đường đèo Khánh Lê - Lâm Đồng khẩn cấp",
        investfield: "Xây lắp",
        provincename: "Tỉnh Khánh Hòa",
        opendate: "2025-10-10",
        bidwiningprice: 180000000000,
        is_winner: false
      }
    ]
  },
  {
    taxcode: "0102661845",
    orgfullname: "Công ty Cổ phần Công nghệ Sao Bắc Đẩu",
    shortname: "Sao Bắc Đẩu",
    main_province: "Thành phố Hà Nội",
    primary_field: "Hàng hóa",
    avg_bid_value: 28000000000,
    total_exp: 35,
    wins: 21,
    keywords: ["phần mềm", "máy tính", "bảo mật", "mạng", "thiết bị", "điện tử"],
    history: [
      {
        id: "sbd-01",
        bid_name: "Trang bị hệ thống máy chủ và mạng lõi cho Bảo hiểm Xã hội Việt Nam",
        investfield: "Hàng hóa",
        provincename: "Thành phố Hà Nội",
        opendate: "2025-02-15",
        bidwiningprice: 65000000000,
        is_winner: true
      },
      {
        id: "sbd-02",
        bid_name: "Mua sắm phần mềm bản quyền Microsoft cho toàn đại học quốc gia",
        investfield: "Hàng hóa",
        provincename: "Thành phố Hồ Chí Minh",
        opendate: "2025-05-11",
        bidwiningprice: 12000000000,
        is_winner: true
      },
      {
        id: "sbd-03",
        bid_name: "Nâng cấp hệ thống tường lửa và an ninh mạng Sở Thông tin truyền thông",
        investfield: "Hàng hóa",
        provincename: "Tỉnh Quảng Nam",
        opendate: "2025-07-19",
        bidwiningprice: 8500000000,
        is_winner: true
      },
      {
        id: "sbd-04",
        bid_name: "Mua sắm trang thiết bị phòng máy thực hành cho Trường THPT Chuyên Lê Quý Đôn",
        investfield: "Hàng hóa",
        provincename: "Thành phố Đà Nẵng",
        opendate: "2025-10-04",
        bidwiningprice: 4200000000,
        is_winner: false
      }
    ]
  },
  {
    taxcode: "0101552233",
    orgfullname: "Tổng công ty Đầu tư Phát triển Nhà và Đô thị (HUD)",
    shortname: "HUD",
    main_province: "Thành phố Hà Nội",
    primary_field: "Xây lắp",
    avg_bid_value: 120000000000,
    total_exp: 15,
    wins: 7,
    keywords: ["trường học", "nhà ở xã hội", "chung cư", "đường", "hạ tầng"],
    history: [
      {
        id: "hud-01",
        bid_name: "Xây dựng hạ tầng kỹ thuật khu đô thị mới Thanh Lâm - Đại Thịnh 2",
        investfield: "Xây lắp",
        provincename: "Thành phố Hà Nội",
        opendate: "2025-04-10",
        bidwiningprice: 180000000000,
        is_winner: true
      },
      {
        id: "hud-02",
        bid_name: "Thi công nhà chung cư cao tầng CT-05 CT-06 Linh Đàm",
        investfield: "Xây lắp",
        provincename: "Thành phố Hà Nội",
        opendate: "2025-07-22",
        bidwiningprice: 210000000000,
        is_winner: false
      },
      {
        id: "hud-03",
        bid_name: "Xây dựng Trường Tiểu học Linh Đàm mới",
        investfield: "Xây lắp",
        provincename: "Thành phố Hà Nội",
        opendate: "2025-09-01",
        bidwiningprice: 55000000000,
        is_winner: true
      }
    ]
  },
  {
    taxcode: "0304678912",
    orgfullname: "Công ty Cổ phần FPT (Khối Dự án Chính phủ FPT IS)",
    shortname: "FPT IS",
    main_province: "Thành phố Hồ Chí Minh",
    primary_field: "Tư vấn",
    avg_bid_value: 45000000000,
    total_exp: 42,
    wins: 28,
    keywords: ["phần mềm", "tích hợp", "tư vấn giải pháp", "máy tính", "chuyển đổi số"],
    history: [
      {
        id: "fpt-01",
        bid_name: "Tư vấn thiết kế quy hoạch Đô thị Thông minh Giai đoạn 1",
        investfield: "Tư vấn",
        provincename: "Tỉnh Bình Dương",
        opendate: "2025-03-12",
        bidwiningprice: 15000000000,
        is_winner: true
      },
      {
        id: "fpt-02",
        bid_name: "Xây dựng hệ thống cơ sở dữ liệu số hóa đất đai tài nguyên",
        investfield: "Hàng hóa",
        provincename: "Tỉnh Quảng Nam",
        opendate: "2025-06-25",
        bidwiningprice: 78000000000,
        is_winner: true
      },
      {
        id: "fpt-03",
        bid_name: "Tư vấn giám sát chất lượng hệ thống thông tin một cửa hành chính công",
        investfield: "Tư vấn",
        provincename: "Thành phố Đà Nẵng",
        opendate: "2025-09-08",
        bidwiningprice: 5500000000,
        is_winner: true
      },
      {
        id: "fpt-04",
        bid_name: "Triển khai phần mềm Quản lý bệnh viện thông minh tại Bệnh viện đa khoa quốc tế",
        investfield: "Hàng hóa",
        provincename: "Thành phố Hồ Chí Minh",
        opendate: "2025-11-20",
        bidwiningprice: 36000000000,
        is_winner: true
      }
    ]
  },
  {
    taxcode: "0103124567",
    orgfullname: "Công ty TNHH Dược phẩm Tuệ Linh",
    shortname: "Tuệ Linh Pharmacy",
    main_province: "Thành phố Hà Nội",
    primary_field: "Y tế",
    avg_bid_value: 15000000000,
    total_exp: 30,
    wins: 18,
    keywords: ["thuốc", "y tế", "dược phẩm", "vắc-xin", "kháng sinh", "thiết bị y tế"],
    history: [
      {
        id: "tl-01",
        bid_name: "Cung cấp thuốc hạ sốt, kháng sinh năm 2025 tại Bệnh viện Bạch Mai",
        investfield: "Y tế",
        provincename: "Thành phố Hà Nội",
        opendate: "2025-01-20",
        bidwiningprice: 24000000000,
        is_winner: true
      },
      {
        id: "tl-02",
        bid_name: "Mua sắm trang thiết bị vật tư y tế chống dịch khẩn cấp",
        investfield: "Y tế",
        provincename: "Thành phố Hồ Chí Minh",
        opendate: "2025-04-14",
        bidwiningprice: 18000000000,
        is_winner: false
      },
      {
        id: "tl-03",
        bid_name: "Cung cấp danh mục thuốc Đông y và dược liệu nội địa",
        investfield: "Y tế",
        provincename: "Tỉnh Thừa Thiên Huế",
        opendate: "2025-08-30",
        bidwiningprice: 9500000000,
        is_winner: true
      }
    ]
  },
  {
    taxcode: "0401889922",
    orgfullname: "Công ty Cổ phần Môi trường và Đô thị Đà Nẵng",
    shortname: "MTĐT Đà Nẵng",
    main_province: "Thành phố Đà Nẵng",
    primary_field: "Phi tư vấn",
    avg_bid_value: 32000000000,
    total_exp: 18,
    wins: 12,
    keywords: ["môi trường", "rác thải", "chăm sóc cây xanh", "vệ sinh", "phi tư vấn"],
    history: [
      {
        id: "mtdt-01",
        bid_name: "Cung cấp dịch vụ thu gom rác thải đô thị Quận Hải Châu năm 2025",
        investfield: "Phi tư vấn",
        provincename: "Thành phố Đà Nẵng",
        opendate: "2025-01-05",
        bidwiningprice: 45000000000,
        is_winner: true
      },
      {
        id: "mtdt-02",
        bid_name: "Chăm sóc duy trì mảng xanh và hoa Tết Nguyên Đán tại công viên thành phố",
        investfield: "Phi tư vấn",
        provincename: "Thành phố Đà Nẵng",
        opendate: "2025-11-15",
        bidwiningprice: 12000000000,
        is_winner: true
      },
      {
        id: "mtdt-03",
        bid_name: "Dịch vụ xử lý nước thải sinh hoạt khu công nghiệp Hòa Khánh",
        investfield: "Phi tư vấn",
        provincename: "Thành phố Đà Nẵng",
        opendate: "2025-07-01",
        bidwiningprice: 28000000000,
        is_winner: true
      },
      {
        id: "mtdt-04",
        bid_name: "Vận hành bãi chôn lấp chất thải rắn Khánh Sơn Giai đoạn 2",
        investfield: "Phi tư vấn",
        provincename: "Tỉnh Quảng Nam",
        opendate: "2025-09-20",
        bidwiningprice: 54000000000,
        is_winner: false
      }
    ]
  },
  {
    taxcode: "4300789012",
    orgfullname: "Công ty Cổ phần Tư vấn Thủy lợi Miền Trung",
    shortname: "Tư vấn Thủy lợi MT",
    main_province: "Thành phố Đà Nẵng",
    primary_field: "Tư vấn",
    avg_bid_value: 8000000000,
    total_exp: 22,
    wins: 13,
    keywords: ["tư vấn", "thủy lợi", "đê kè", "giám sát thi công", "đập thủy điện"],
    history: [
      {
        id: "tvtl-01",
        bid_name: "Tư vấn lập dự án đầu tư đê kè sông Vu Gia sạt lở",
        investfield: "Tư vấn",
        provincename: "Tỉnh Quảng Nam",
        opendate: "2025-02-18",
        bidwiningprice: 4500000000,
        is_winner: true
      },
      {
        id: "tvtl-02",
        bid_name: "Tư vấn khảo sát địa chất công trình hồ chứa nước Hòa Trung",
        investfield: "Tư vấn",
        provincename: "Thành phố Đà Nẵng",
        opendate: "2025-05-24",
        bidwiningprice: 3200000000,
        is_winner: true
      },
      {
        id: "tvtl-03",
        bid_name: "Tư vấn thiết kế kỹ thuật thi công cống ngăn mặn giữ nguồn nước ngọt",
        investfield: "Tư vấn",
        provincename: "Tỉnh Quảng Ngãi",
        opendate: "2025-09-15",
        bidwiningprice: 6800000000,
        is_winner: false
      }
    ]
  },
  {
    taxcode: "0200115599",
    orgfullname: "Công ty Cổ phần Thiết bị Y tế Hải Phòng (HEMED)",
    shortname: "Hải Phòng Medical",
    main_province: "Thành phố Hải Phòng",
    primary_field: "Y tế",
    avg_bid_value: 55000000000,
    total_exp: 16,
    wins: 9,
    keywords: ["thiết bị y tế", "máy chụp x-quang", "máy siêu âm", "giường bệnh", "y tế"],
    history: [
      {
        id: "hpm-01",
        bid_name: "Cung cấp lắp đặt hệ thống máy chụp CT Scanner 128 lát cắt",
        investfield: "Y tế",
        provincename: "Thành phố Hải Phòng",
        opendate: "2025-03-10",
        bidwiningprice: 45000000000,
        is_winner: true
      },
      {
        id: "hpm-02",
        bid_name: "Trang bị giường bệnh nhân và tủ đầu giường inox cao cấp năm 2025",
        investfield: "Y tế",
        provincename: "Tỉnh Quảng Ninh",
        opendate: "2025-06-18",
        bidwiningprice: 12000000000,
        is_winner: true
      },
      {
        id: "hpm-03",
        bid_name: "Hệ thống nội soi tiêu hóa phục vụ chẩn đoán bệnh",
        investfield: "Y tế",
        provincename: "Thành phố Hà Nội",
        opendate: "2025-10-14",
        bidwiningprice: 15000000000,
        is_winner: false
      }
    ]
  },
  {
    taxcode: "1801235678",
    orgfullname: "Tổng Công ty Cơ điện Xây dựng (AGRIMECO)",
    shortname: "AGRIMECO",
    main_province: "Tỉnh Nam Định",
    primary_field: "Xây lắp",
    avg_bid_value: 140000000000,
    total_exp: 20,
    wins: 8,
    keywords: ["điện", "trạm biến áp", "cáp ngầm", "thủy điện", "thi công cơ điện"],
    history: [
      {
        id: "ame-01",
        bid_name: "Xây lắp đường dây 500kV mạch 3 Quỳnh Lưu - Thanh Hóa",
        investfield: "Xây lắp",
        provincename: "Tỉnh Thanh Hóa",
        opendate: "2025-04-12",
        bidwiningprice: 250000000000,
        is_winner: true
      },
      {
        id: "ame-02",
        bid_name: "Trạm biến áp 220kV và đường dây đấu nối cấp điện khu công nghiệp",
        investfield: "Xây lắp",
        provincename: "Tỉnh Nam Định",
        opendate: "2025-08-01",
        bidwiningprice: 110000000000,
        is_winner: true
      },
      {
        id: "ame-03",
        bid_name: "Sản xuất lắp ráp cửa van cơ khí hồ chứa thủy lợi đập dâng",
        investfield: "Xây lắp",
        provincename: "Tỉnh Nghệ An",
        opendate: "2025-11-19",
        bidwiningprice: 75000000000,
        is_winner: false
      }
    ]
  }
];
