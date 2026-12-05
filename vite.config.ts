import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// استخدام مسار نسبي لضمان العمل السلس محلياً وعلى الاستضافات الساكنة مثل GitHub Pages و Vercel
export default defineConfig({
  base: './',
  plugins: [react()],
});
