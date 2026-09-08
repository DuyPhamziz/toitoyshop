import React, { useState } from "react";
import { Save, Globe, Bell, Lock, Palette, Mail } from "lucide-react";

export default function Settings() {
  const [settings, setSettings] = useState({
    siteName: "ToiToy Shop",
    siteEmail: "contact@toytoishop.com",
    sitePhone: "+84 1900 1234",
    currency: "VND",
    language: "vi",
    notifications: {
      orderEmail: true,
      orderSMS: false,
      promotionEmail: true,
      newsletter: true,
    },
    shipping: {
      freeShippingThreshold: 500000,
      standardShippingFee: 30000,
      expressShippingFee: 50000,
    },
  });

  const handleSave = () => {
    alert("Cài đặt đã được lưu!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Cài đặt hệ thống</h1>
          <p className="text-gray-500 mt-1">Quản lý cấu hình website</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-blue-600 text-blue-700 rounded-lg hover:shadow-lg transition"
        >
          <Save size={20} />
          Lưu thay đổi
        </button>
      </div>

      {/* General Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Globe className="text-blue-600" size={24} />
          </div>
          <h2 className="text-lg font-bold text-gray-800">Thông tin chung</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tên website</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={settings.siteEmail}
              onChange={(e) => setSettings({ ...settings, siteEmail: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
            <input
              type="text"
              value={settings.sitePhone}
              onChange={(e) => setSettings({ ...settings, sitePhone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tiền tệ</label>
            <select
              value={settings.currency}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="VND">VND - Việt Nam Đồng</option>
              <option value="USD">USD - US Dollar</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-amber-100 rounded-lg">
            <Bell className="text-amber-600" size={24} />
          </div>
          <h2 className="text-lg font-bold text-gray-800">Thông báo</h2>
        </div>
        <div className="space-y-4">
          <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
            <div>
              <p className="font-medium text-gray-800">Email đơn hàng</p>
              <p className="text-sm text-gray-500">Gửi email khi có đơn hàng mới</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.orderEmail}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, orderEmail: e.target.checked },
                })
              }
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
            <div>
              <p className="font-medium text-gray-800">SMS đơn hàng</p>
              <p className="text-sm text-gray-500">Gửi SMS thông báo đơn hàng</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.orderSMS}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, orderSMS: e.target.checked },
                })
              }
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
            <div>
              <p className="font-medium text-gray-800">Email khuyến mãi</p>
              <p className="text-sm text-gray-500">Gửi email về các chương trình khuyến mãi</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.promotionEmail}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, promotionEmail: e.target.checked },
                })
              }
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
          </label>
        </div>
      </div>

      {/* Shipping Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Palette className="text-purple-600" size={24} />
          </div>
          <h2 className="text-lg font-bold text-gray-800">Cài đặt vận chuyển</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Miễn phí ship từ
            </label>
            <div className="relative">
              <input
                type="number"
                value={settings.shipping.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: { ...settings.shipping, freeShippingThreshold: parseInt(e.target.value) },
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">đ</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phí ship tiêu chuẩn</label>
            <div className="relative">
              <input
                type="number"
                value={settings.shipping.standardShippingFee}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: { ...settings.shipping, standardShippingFee: parseInt(e.target.value) },
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">đ</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phí ship nhanh</label>
            <div className="relative">
              <input
                type="number"
                value={settings.shipping.expressShippingFee}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: { ...settings.shipping, expressShippingFee: parseInt(e.target.value) },
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">đ</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
