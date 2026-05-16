@echo off
echo Đang khởi động PTP Dashboard...
start cmd /k "npm run dev"
echo Đợi 5 giây để Vite khởi động...
timeout /t 5
echo Đang khởi động Cloudflare Tunnel...
if exist cloudflared.exe (
    cloudflared.exe tunnel run ptp-vtech-tunnel
) else (
    echo [LÔI] Không tìm thấy file cloudflared.exe trong thư mục này. 
    echo Vui lòng tải về từ https://github.com/cloudflare/cloudflared/releases
    pause
)
