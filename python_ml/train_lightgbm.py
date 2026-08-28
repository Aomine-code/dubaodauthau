# -*- coding: utf-8 -*-
"""
NCKH P5 KHDN 2026 - VietinBank
Giai đoạn 2: Nâng cấp mô hình gợi ý nhà thầu tiềm năng
--------------------------------------------------------------------------
TẬP LỆNH HUẤN LUYỆN MACHINE LEARNING (LIGHTGBM CLASSIFIER)
với Xử lý Mất Cân Bằng Dữ Liệu, Time-based Split & Tính toán Chỉ số KS đặc thù
--------------------------------------------------------------------------
"""

import os
import pickle
import numpy as np
import pandas as pd
import lightgbm as lgb
from datetime import datetime, timedelta
from sklearn.metrics import roc_auc_score, classification_report, confusion_matrix
from scipy.stats import ks_2samp

# --------------------------------------------------------------------------
# 1. MÔ PHỎNG DỮ LIỆU ĐẤU THẦU THỰC TẾ (CƠ SỞ DỮ LIỆU LIÊN QUAN)
# --------------------------------------------------------------------------
def generate_synthetic_vietin_data(n_samples=10000):
    """
    Tạo tập dữ liệu mô phỏng khớp hoàn toàn với định dạng từ muasamcong.mpi.gov.vn
    và hồ sơ nội bộ của VietinBank.
    """
    np.random.seed(42)
    
    # Danh sách các biến hạng mục thực tế
    provinces = ["Thành phố Hà Nội", "Thành phố Hồ Chí Minh", "Thành phố Đà Nẵng", 
                 "Thành phố Hải Phòng", "Tỉnh Phú Yên", "Tỉnh Nam Định", "Tỉnh Quảng Ninh", "Tỉnh Bình Dương"]
    fields = ["Xây lắp", "Y tế", "Tư vấn", "Hàng hóa", "Phi tư vấn"]
    
    data = []
    start_date = datetime(2024, 1, 1)
    
    for i in range(n_samples):
        # Trôi dần thời gian từ 2024 đến hết 2025 (để làm Time-based Split)
        days_offset = np.random.randint(0, 730)
        bid_date = start_date + timedelta(days=days_offset)
        
        # Đặc trưng Gói thầu (Tender Info)
        tender_province = np.random.choice(provinces)
        tender_field = np.random.choice(fields)
        tender_price = np.random.exponential(scale=50e9) + 5e8 # từ 500tr đến vài trăm tỷ
        
        # Đặc trưng Nhà thầu (Contractor Info)
        contractor_province = np.random.choice(provinces, p=[0.3, 0.2, 0.1, 0.1, 0.05, 0.05, 0.1, 0.1])
        contractor_field = np.random.choice(fields, p=[0.4, 0.15, 0.15, 0.2, 0.1])
        contractor_avg_val = np.random.exponential(scale=45e9) + 1e9
        contractor_total_exp = np.random.randint(1, 50)
        contractor_wins = int(contractor_total_exp * np.random.uniform(0.1, 0.5))
        
        # Bắt cặp đặc trưng so khớp (Feature Engineering)
        is_same_province = 1 if tender_province == contractor_province else 0
        field_matches = 1 if tender_field == contractor_field else 0
        price_ratio = tender_price / contractor_avg_val
        recency_days = np.random.randint(5, 500) # Số ngày kể từ gói thầu nộp gần nhất
        keyword_match_score = np.random.uniform(0, 3) # Điểm khớp từ hiệu ứng NLP
        
        # Tính toán Logit cơ sở để quyết định nhãn (Y) có tham gia đấu thầu hay không
        # Logic phản ánh hành động thực tế: Thích cùng tỉnh, thích đúng ngành, thầu phù hợp vốn, có kinh nghiệm
        logit = (-1.8  # Baseline thấp phản ánh xác suất thực tế nhỏ
                 + 1.6 * is_same_province
                 + 1.4 * field_matches
                 + (-1.5 if price_ratio > 3.0 or price_ratio < 0.1 else 0.8) # vốn có tương thích không
                 + 0.5 * keyword_match_score
                 + 0.02 * contractor_total_exp
                 - 0.002 * recency_days)
        
        # Xác suất tham gia đấu thầu (nhị phân 0 hoặc 1)
        p_participation = 1 / (1 + np.exp(-logit))
        y_participation = 1 if np.random.random() < p_participation else 0
        
        # Nếu tham gia thầu (y_participation=1), tỷ lệ thắng thầu thực tế sẽ phụ thuộc năng lực
        if y_participation == 1:
            win_logit = -1.0 + 1.2 * is_same_province + 1.5 * (contractor_wins / contractor_total_exp)
            p_win = 1 / (1 + np.exp(-win_logit))
            y_win = 1 if np.random.random() < p_win else 0
        else:
            y_win = 0 # không đấu sao thắng
            
        data.append({
            "bid_date": bid_date,
            "is_same_province": is_same_province,
            "field_matches": field_matches,
            "price_ratio": price_ratio,
            "contractor_total_exp": contractor_total_exp,
            "historical_winrate": contractor_wins / contractor_total_exp,
            "recency_days": recency_days,
            "keyword_match_score": keyword_match_score,
            "y_participation": y_participation, # Mục tiêu dự đoán 1 (Nhà thầu sẽ tham gia thầu)
            "y_win": y_win                       # Mục tiêu dự đoán 2 (Nhà thầu trúng thầu)
        })
        
    df = pd.DataFrame(data)
    # Sắp xếp theo ngày tăng dần để tránh rò rỉ dữ liệu khi chia train/val
    df = df.sort_values(by="bid_date").reset_index(drop=True)
    return df

# --------------------------------------------------------------------------
# 2. CHIA TẬP DATA THEO THỜI GIAN (TIME-BASED SPLIT - TRÁNH DATA LEAKAGE)
# --------------------------------------------------------------------------
print(">>> Bước 1: Khởi tạo dữ liệu đấu thầu lịch sử...")
df = generate_synthetic_vietin_data(n_samples=12000)

print(f"Tổng số bản ghi thu thập: {len(df)}")
print(f"Số lượng nhà thầu tham gia đấu thầu (Class 1): {df['y_participation'].sum()} ({df['y_participation'].mean()*100:.2f}%)")
print(f"Số lượng nhà thầu trúng thầu thực tế: {df['y_win'].sum()} ({df['y_win'].mean()*100:.2f}%)\n")

# Định nghĩa điểm phân chia theo thời gian để kiểm thử
# Điểm cắt: 80% thời gian đầu dùng cho Train, 20% thời gian cuối dùng cho Validation
split_date = df['bid_date'].quantile(0.80)
print(f">>> Mốc phân chia kiểm thử (OOT Split Date): {split_date.strftime('%Y-%m-%d')}")

train_df = df[df['bid_date'] < split_date].copy()
val_df = df[df['bid_date'] >= split_date].copy()

print(f"Tập Huấn Luyện (Train Set): {len(train_df)} dòng (từ {train_df['bid_date'].min().strftime('%Y-%m-%d')} đến {train_df['bid_date'].max().strftime('%Y-%m-%d')})")
print(f"Tập Kiểm Thử Validation (OOT Set): {len(val_df)} dòng (từ {val_df['bid_date'].min().strftime('%Y-%m-%d')} đến {val_df['bid_date'].max().strftime('%Y-%m-%d')})\n")

features = [
    "is_same_province", 
    "field_matches", 
    "price_ratio", 
    "contractor_total_exp", 
    "historical_winrate", 
    "recency_days", 
    "keyword_match_score"
]

X_train, y_train = train_df[features], train_df["y_participation"]
X_val, y_val = val_df[features], val_df["y_participation"]

# --------------------------------------------------------------------------
# 3. THIẾT LẬP MÔ HÌNH LIGHTGBM VỚI XỬ LÝ MẤT CÂN BẰNG
# --------------------------------------------------------------------------
print(">>> Bước 2: Thiết lập cấu hình tham số LightGBM...")

# Do dữ liệu mất cân bằng (chỉ có ~20% nhà thầu thực sự tham gia thầu cho mỗi cặp),
# ta sử dụng trọng số bù đắp 'scale_pos_weight' dựa trên công thức: (số âm / số dương)
negative_count = (y_train == 0).sum()
positive_count = (y_train == 1).sum()
imbalance_ratio = negative_count / positive_count

print(f"Tỷ lệ mất cân bằng (Negative/Positive) trong tập Train: {imbalance_ratio:.2f}")

# Cấu hình bộ điều tham số cho bài toán Phân Loại Nhị Phân (Binary Classification)
params = {
    'objective': 'binary',
    'metric': 'auc',
    'boosting_type': 'gbdt',
    'learning_rate': 0.05,
    'num_leaves': 31,
    'max_depth': 6,
    'scale_pos_weight': float(imbalance_ratio), # Phạt nặng hơn khi đoán trượt các mẫu dương
    'feature_fraction': 0.8,
    'bagging_fraction': 0.9,
    'bagging_freq': 5,
    'verbose': -1,
    'random_state': 42
}

# Đổi định dạng dataset sang đối tượng tối ưu của LightGBM
lgb_train = lgb.Dataset(X_train, y_train)
lgb_val = lgb.Dataset(X_val, y_val, reference=lgb_train)

# --------------------------------------------------------------------------
# 4. HUẤN LUYỆN MÔ HÌNH (TRAINING PHASE)
# --------------------------------------------------------------------------
print(">>> Bước 3: Đang bắt đầu huấn luyện LightGBM...")
model = lgb.train(
    params,
    lgb_train,
    num_boost_round=150,
    valid_sets=[lgb_train, lgb_val],
    callbacks=[lgb.early_stopping(stopping_rounds=15, verbose=False), lgb.log_evaluation(period=25)]
)
print("Huấn luyện thành công!\n")

# --------------------------------------------------------------------------
# 5. ĐÁNH GIÁ CHẤT LƯỢNG MÔ HÌNH & TÍNH TOÁN KS STATISTIC
# --------------------------------------------------------------------------
print(">>> Bước 4: Đánh giá mô hình trên tập validation...")

# Dự báo ra dữ liệu xác suất thực tế từ mô hình (từ 0.0 đến 1.0)
y_prob = model.predict(X_val, num_iteration=model.best_iteration)

# Đổi xác suất thành nhãn phân lớp cứng (0 hoặc 1) tại ngưỡng tối ưu 0.5
y_pred = (y_prob >= 0.5).astype(int)

# 5.1 Chỉ số AUC-ROC
auc = roc_auc_score(y_val, y_prob)
print(f"--------------------------------------------------")
print(f"🔥 CHỈ SỐ AUC-ROC ĐẠT ĐƯỢC: {auc:.4f} (VietinBank yêu cầu >= 0.75)")
print(f"--------------------------------------------------")

# 5.2 Tính toán Chỉ Số KS (Kolmogorov-Smirnov)
def calculate_ks_statistic(y_true, y_probs):
    """
    Tính khoảng cách phân tách tối đa giữa hai phân bố lũy tích 
    của nhóm tích cực (y=1) và tiêu cực (y=0) - Thường gọi là điểm KS.
    """
    # Lấy điểm xác suất của 2 nhóm tương quan riêng biệt
    prob_positive = y_probs[y_true == 1]
    prob_negative = y_probs[y_true == 0]
    
    # Sử dụng hàm kiểm định 2 mẫu Kolmogorov-Smirnov của scipy
    ks_stat, _ = ks_2samp(prob_positive, prob_negative)
    return ks_stat * 100 # Chuyển sang đơn vị %

ks_score = calculate_ks_statistic(y_val, y_prob)
print(f"🔥 CHỈ SỐ KS (Kolmogorov-Smirnov) ĐẠT ĐƯỢC: {ks_score:.2f}%")
print(f"   => Đánh giá khả năng phân tách:")
if ks_score > 50:
    print("   => Điểm KS trên 50%: Mô hình cực kỳ xuất sắc trong phân biệt nhà thầu thật và lót nền!")
elif ks_score > 40:
    print("   => Điểm KS 40% - 50%: Mô hình tốt, khả năng ứng dụng thực tế cao.")
else:
    print("   => Điểm KS dưới 40%: Mô hình ở mức trung bình trung.")
print(f"--------------------------------------------------")

# 5.3 In Bảng Báo cáo Phân lớp (Classification Report)
print("Báo cáo Chi tiết Classification Report:")
print(classification_report(y_val, y_pred, target_names=["Không tham gia (0)", "Sẽ tham gia (1)"]))

# 5.4 Quan sát Trọng số Đóng góp của các Đặc Trưng (Feature Importance)
print("Trọng số phân tách rẽ nhánh (Feature Importance):")
importance = model.feature_importance(importance_type='split')
feature_imp_df = pd.DataFrame({
    'Đặc trưng': features,
    'Điểm đóng góp (Trees split)': importance
}).sort_values(by='Điểm đóng góp (Trees split)', ascending=False)

for index, row in feature_imp_df.iterrows():
    print(f" - {row['Đặc trưng']}: {row['Điểm đóng góp (Trees split)']} lần rẽ nhánh")

# --------------------------------------------------------------------------
# 6. ĐÓNG GÓI MODEL ARTIFACTS SẴN SÀNG CHO DEPLOY
# --------------------------------------------------------------------------
os.makedirs("artifacts", exist_ok=True)
artifact_path = "artifacts/lgb_classifier.pkl"

with open(artifact_path, "wb") as f:
    # Đóng gói cả bộ tham số chuẩn hóa và model nhị phân
    pickle.dump({
        "model": model,
        "features": features,
        "trained_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "metrics": {
            "auc": auc,
            "ks": ks_score
        }
    }, f)

print(f"\n📦 Đã xuất ra tệp đóng gói artifacts thành công tại: '{artifact_path}'")
print("Nhóm phát triển Giai đoạn 3 có thể load trực tiếp tệp này để inference tự động mỗi ngày bằng Python!")
