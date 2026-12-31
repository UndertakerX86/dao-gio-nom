// Nơi cất tài khoản và đảo (Supabase, chung project với web Quiz nhưng game có ngăn riêng, xem supabase.sql).
// Máy chủ chưa chạy supabase.sql thì game tự ẩn nút đăng nhập và chỉ lưu trên máy.
// key là khóa "publishable", được phép để công khai. KHÔNG BAO GIỜ dán khóa "secret" hay "service_role" vào đây.
export const CLOUD = { url: 'https://gbbrcccyongqpqctjzzk.supabase.co', key: 'sb_publishable_3nZS7-WSUyPjocNv6KRb3A_qmAVv0SO' };
