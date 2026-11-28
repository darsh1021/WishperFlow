import React from 'react';
import WebPlatformView from './views/WebPlatformView';
import ToastContainer from './components/ToastContainer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#F3F6F5] text-[#10201E] font-sans antialiased">
      <ToastContainer />
      <WebPlatformView />
    </div>
  );
}
