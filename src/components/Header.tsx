import React, { useState, useEffect } from 'react';
import {
  Search,
  User as UserIcon,
  Heart,
  ShoppingBag,
  Globe,
  Truck,
  Sparkles,
  Gift,
  RefreshCw,
  LogOut,
  ShieldCheck,
  ExternalLink,
  ChevronDown,
  Building2,
  ArrowRight,
  Menu,
  X,
  PanelRightClose,
  PanelRightOpen
} from 'lucide-react';
import { socket } from '../lib/api';

interface HeaderProps {
  portalMode: 'storefront' | 'admin' | 'wholesale';
  currentTab?: string;
  setCurrentTab?: (tab: string) => void;
  onRefresh?: () => void;
  staffUser?: any;
  customerUser?: any;
  onStaffLogout?: () => void;
  onCustomerLogout?: () => void;
  onOpenCustomerAuth?: () => void;
  onOpenCustomerOrders?: () => void;
  onOpenCheckout?: () => void;
  onNavigatePortal: (portal: 'storefront' | 'admin' | 'wholesale') => void;
  cartCount?: number;
  onSelectMenuItem?: (itemId: string) => void;
  activeMenuItem?: string;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  portalMode,
  currentTab = 'storefront',
  setCurrentTab,
  onRefresh,
  staffUser,
  customerUser,
  onStaffLogout,
  onCustomerLogout,
  onOpenCustomerAuth,
  onOpenCustomerOrders,
  onOpenCheckout,
  onNavigatePortal,
  cartCount = 0,
  onSelectMenuItem,
  activeMenuItem = 'all',
  isSidebarOpen = true,
  onToggleSidebar
}) => {
  const [isSocketConnected, setIsSocketConnected] = useState(socket.connected);
  const [customerMenuOpen, setCustomerMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    function onConnect() { setIsSocketConnected(true); }
    function onDisconnect() { setIsSocketConnected(false); }
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  const storefrontMenuItems = [
    { id: 'home', label: 'الرئيسية', icon: '🏠', targetSection: 'hero' },
    { id: 'rosaries', label: 'المسابيح', icon: '📿', targetSection: 'products' },
    { id: 'rare', label: 'النوادر', icon: '🏺', targetSection: 'products' },
    { id: 'gemstones', label: 'الأحجار الكريمة', icon: '💎', targetSection: 'products' },
    { id: 'gifts', label: 'الهدايا', icon: '🎁', targetSection: 'products' },
    { id: 'b2b', label: 'مبيعات الجملة B2B', icon: '🏛️', action: () => onNavigatePortal('wholesale') },
    { id: 'contact', label: 'تواصل معنا', icon: '📞', action: () => window.open('https://wa.me/971504084006', '_blank') },
  ];

  const handleMenuItemClick = (item: typeof storefrontMenuItems[0]) => {
    if (item.action) {
      item.action();
      return;
    }

    if (onSelectMenuItem) {
      onSelectMenuItem(item.id);
      return;
    }

    // Fallback: Return to storefront and scroll
    onNavigatePortal('storefront');
    if (item.id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTimeout(() => {
        const el = document.getElementById(item.targetSection || 'products-section') || document.getElementById('products');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EBE3D5] shadow-[0_2px_15px_rgba(70,45,15,0.04)] selection:bg-[#C9972B]/20">
      {/* Top Language & Currency Bar (Desktop Only) */}
      <div className="hidden md:flex max-w-7xl mx-auto px-4 sm:px-6 py-1 items-center justify-between text-[11px] text-[#746A5D] border-b border-[#F5EFE6]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-semibold text-[#4B4338]">
            <Globe className="w-3.5 h-3.5 text-[#C9972B]" />
            <span>العربية</span>
          </span>
          <span className="text-[#D8D0C4]">|</span>
          <span className="font-mono text-[#4B4338]">AED</span>

          {/* Quick switch between Retail & Wholesale Portal */}
          {portalMode === 'storefront' && (
            <>
              <span className="text-[#D8D0C4]">|</span>
              <button
                onClick={() => onNavigatePortal('wholesale')}
                className="flex items-center gap-1 font-bold text-[#9A6817] hover:text-[#C9972B] hover:underline cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5 text-[#C9972B]" />
                <span>بوابة تجار الجملة (B2B)</span>
              </button>
            </>
          )}

          {portalMode === 'wholesale' && (
            <>
              <span className="text-[#D8D0C4]">|</span>
              <button
                onClick={() => onNavigatePortal('storefront')}
                className="flex items-center gap-1 font-bold text-[#26221C] hover:text-[#9A6817] hover:underline cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5 text-[#C9972B]" />
                <span>العودة لمتجر التجزئة (قطاعي)</span>
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isSocketConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <span className="text-[10px] text-[#746A5D]">
              {isSocketConnected ? 'المخزون متزامن لحظياً' : 'وضع عدم الاتصال'}
            </span>
          </span>

          {portalMode === 'admin' && onRefresh && (
            <button
              onClick={onRefresh}
              title="تحديث البيانات"
              className="p-1 hover:text-[#C9972B] transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Quick link to Storefront when inside Admin */}
          {portalMode === 'admin' && (
            <button
              onClick={() => onNavigatePortal('storefront')}
              className="flex items-center gap-1 text-[11px] font-bold text-[#9A6817] hover:underline cursor-pointer"
            >
              <span>معاينة المتجر الخارجي</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* 3. Main Header Navigation */}
      <div className={`${portalMode === 'admin' ? 'w-full px-4 sm:px-6' : 'max-w-7xl mx-auto px-4 sm:px-6'} py-2.5 flex items-center justify-between gap-4`}>
        {/* Right: Golden Logo and Admin Sidebar Toggle */}
        <div className="flex items-center gap-3">
          {portalMode === 'admin' && onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer active:scale-95 ${
                isSidebarOpen
                  ? 'bg-[#FAF4E8] text-[#9A6817] hover:bg-[#F2ECE1] border border-[#E4D5B8]'
                  : 'bg-gradient-to-r from-[#9A6817] via-[#C9972B] to-[#E2B84B] text-white hover:brightness-105 border border-[#C9972B] shadow-md'
              }`}
              title={isSidebarOpen ? 'إخفاء القائمة الجانبية لتوسيع مساحة الشاشة' : 'إظهار القائمة الجانبية'}
            >
              {isSidebarOpen ? (
                <>
                  <PanelRightClose className="w-4 h-4 text-[#C9972B]" />
                  <span className="hidden sm:inline">إخفاء القائمة</span>
                </>
              ) : (
                <>
                  <PanelRightOpen className="w-4 h-4 text-white" />
                  <span className="font-extrabold">إظهار القائمة</span>
                </>
              )}
            </button>
          )}

          <div
            onClick={() => {
              if (portalMode === 'admin' && setCurrentTab) {
                setCurrentTab('dashboard');
              } else {
                onNavigatePortal('storefront');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="cursor-pointer flex items-center shrink-0"
          >
            <img
              src="/branding/logo-header.png"
              alt="هيبة السلطان - HAYBAT ALSULTAN"
              width={200}
              height={64}
              decoding="async"
              className="h-12 sm:h-16 w-auto object-contain hover:opacity-95 transition"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>

        {/* Center: Nav Links based on portal */}
        {portalMode === 'storefront' ? (
          <nav className="hidden lg:flex items-center gap-3 text-[13px] font-semibold text-[#3D352E]">
            {storefrontMenuItems.map((item) => {
              const isActive = activeMenuItem === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuItemClick(item)}
                  className={`flex items-center gap-1.5 py-1.5 px-3 rounded-full transition group cursor-pointer ${
                    isActive
                      ? 'bg-[#26221C] text-[#E2B84B] shadow-xs font-bold'
                      : item.id === 'b2b'
                      ? 'text-[#9A6817] bg-[#FAF4E8] hover:bg-[#F3E7CE] border border-[#E4D5B8] font-bold'
                      : 'text-[#4B4338] hover:text-[#C9972B] hover:bg-[#FBF8F2]'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center border transition ${
                    isActive
                      ? 'bg-[#1C1814] border-[#E2B84B]/40'
                      : 'bg-[#F4EEE3] border-[#EADBCE] group-hover:border-[#C9972B]'
                  }`}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        ) : portalMode === 'wholesale' ? (
          <div className="hidden md:flex items-center gap-2 text-xs font-bold text-[#9A6817] bg-[#FAF4E8] px-4 py-2 rounded-2xl border border-[#E4D5B8]">
            <Building2 className="w-4 h-4 text-[#C9972B]" />
            <span>بوابة التوريد والشراء بالجملة لكبار التجار (B2B Private Portal)</span>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-2 text-xs font-bold text-[#8C8275] bg-[#F7EFE3] px-3 py-1.5 rounded-xl border border-[#EADBCE]">
            <ShieldCheck className="w-4 h-4 text-[#C9972B]" />
            <span>لوحة الإدارة المركزية — هيبة السلطان</span>
          </div>
        )}

        {/* Left: Customer/Admin Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile Menu Compact Button (Icon-only on mobile < md, labeled on md..lg) */}
          {(portalMode === 'storefront' || portalMode === 'wholesale') && (
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden relative w-10 h-10 md:w-auto md:h-auto md:px-3 md:py-1.5 rounded-full bg-[#FAF4E8] text-[#9A6817] hover:bg-[#F3E7CE] border border-[#E4D5B8] flex items-center justify-center gap-1.5 transition text-xs font-bold active:scale-95 cursor-pointer shadow-2xs"
              aria-label={isMobileMenuOpen ? 'إغلاق القائمة' : 'القائمة'}
              title={isMobileMenuOpen ? 'إغلاق القائمة' : 'القائمة'}
            >
              {isMobileMenuOpen ? (
                <>
                  <X className="w-5 h-5 md:w-4 md:h-4 text-[#9A6817]" />
                  <span className="hidden md:inline">إغلاق</span>
                </>
              ) : (
                <>
                  <Menu className="w-5 h-5 md:w-4 md:h-4 text-[#C9972B]" />
                  <span className="hidden md:inline">القائمة</span>
                </>
              )}
            </button>
          )}

          {portalMode !== 'admin' ? (
            <div className="hidden md:flex items-center gap-2 sm:gap-3">
              {portalMode === 'storefront' && (
                <button
                  onClick={() => {
                    const el = document.getElementById('products');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-9 h-9 rounded-full hover:bg-[#F4EEE3] text-[#2B241B] hover:text-[#C9972B] flex items-center justify-center transition border border-transparent hover:border-[#EADBCE]"
                  title="البحث في المسابيح"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}

              {/* Customer / Merchant Account Button */}
              <div className="relative">
                {customerUser ? (
                  <div>
                    <button
                      onClick={() => setCustomerMenuOpen(!customerMenuOpen)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF4E8] text-[#9A6817] hover:bg-[#F3E7CE] border border-[#E4D5B8] transition text-xs font-bold"
                    >
                      <UserIcon className="w-3.5 h-3.5" />
                      <span className="max-w-[120px] truncate">
                        {customerUser.company_name || customerUser.full_name || 'حسابي'}
                      </span>
                      <ChevronDown className="w-3 h-3" />
                    </button>

                    {customerMenuOpen && (
                      <div className="absolute left-0 mt-2 w-52 bg-white border border-[#EBE3D5] rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95">
                        <div className="px-4 py-2 border-b border-[#F5EFE6]">
                          {customerUser.company_name && (
                            <p className="text-[10px] text-[#9A6817] font-bold">🏛️ {customerUser.company_name}</p>
                          )}
                          <p className="text-xs font-bold text-[#26221C] truncate">{customerUser.full_name}</p>
                          <p className="text-[10px] text-[#8C8275] truncate">{customerUser.phone || customerUser.email}</p>
                        </div>

                        {portalMode === 'storefront' ? (
                          <button
                            onClick={() => {
                              setCustomerMenuOpen(false);
                              onNavigatePortal('wholesale');
                            }}
                            className="w-full text-right px-4 py-2 text-xs font-medium text-[#9A6817] hover:bg-[#FAF4E8] flex items-center gap-2"
                          >
                            <Building2 className="w-3.5 h-3.5" />
                            <span>بوابة طلبات الجملة</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setCustomerMenuOpen(false);
                              onNavigatePortal('storefront');
                            }}
                            className="w-full text-right px-4 py-2 text-xs font-medium text-[#4B4338] hover:bg-[#FAF4E8] flex items-center gap-2"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>المتجر الخارجي (قطاعي)</span>
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setCustomerMenuOpen(false);
                            if (onOpenCustomerOrders) onOpenCustomerOrders();
                          }}
                          className="w-full text-right px-4 py-2 text-xs font-medium text-[#4B4338] hover:bg-[#FAF4E8] flex items-center gap-2"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>سجل الطلبات والمشتريات</span>
                        </button>

                        <button
                          onClick={() => {
                            setCustomerMenuOpen(false);
                            if (onCustomerLogout) onCustomerLogout();
                          }}
                          className="w-full text-right px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-[#F5EFE6]"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>تسجيل الخروج</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={onOpenCustomerAuth}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-[#F4EEE3] text-[#2B241B] hover:text-[#C9972B] border border-[#EADBCE] transition text-xs font-bold"
                    title="تسجيل الدخول / حساب عميل"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>دخول / حساب</span>
                  </button>
                )}
              </div>

              {portalMode === 'storefront' && (
                <>
                  <button
                    onClick={() => {
                      const el = document.getElementById('products');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-9 h-9 rounded-full hover:bg-[#F4EEE3] text-[#2B241B] hover:text-[#C9972B] flex items-center justify-center transition border border-transparent hover:border-[#EADBCE]"
                    title="المفضلة"
                  >
                    <Heart className="w-4 h-4" />
                  </button>

                  <button
                    onClick={onOpenCheckout}
                    className="w-9 h-9 rounded-full bg-[#FAF4E8] text-[#9A6817] hover:bg-[#C9972B] hover:text-white flex items-center justify-center transition border border-[#EADBCE] relative"
                    title="سلة التسوق"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C9972B] text-white text-[10px] font-bold flex items-center justify-center border border-white">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </>
              )}
            </div>
          ) : (
            /* Staff/Admin User Profile Info & Logout */
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-bold text-[#26221C] leading-tight">{staffUser?.full_name || 'الموظف'}</p>
                <span className="text-[10px] bg-[#FAF4E8] text-[#9A6817] px-2 py-0.5 rounded-md font-bold border border-[#E4D5B8]">
                  {staffUser?.role === 'OWNER'
                    ? 'مالك المتجر'
                    : staffUser?.role === 'SUPERVISOR'
                    ? 'مشرف عام'
                    : staffUser?.role === 'SALES'
                    ? 'نقطة البيع'
                    : staffUser?.role === 'ACCOUNTANT'
                    ? 'محاسب'
                    : staffUser?.role === 'WORKSHOP'
                    ? 'فني الورشة'
                    : 'موظف مصرح'}
                </span>
              </div>

              {onStaffLogout && (
                <button
                  onClick={onStaffLogout}
                  title="تسجيل خروج من الإدارة"
                  className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Mobile Dropdown Navigation Menu */}
      {(portalMode === 'storefront' || portalMode === 'wholesale') && isMobileMenuOpen && (
        <div className="lg:hidden border-t border-[#EBE3D5] bg-gradient-to-b from-white via-[#FCFAF7] to-[#F7F2E9] shadow-xl animate-in slide-in-from-top-2 duration-200 max-h-[80vh] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 py-3.5 space-y-3">
            {/* Consolidated Top Header Actions (Mobile Only < md) */}
            <div className="md:hidden space-y-2.5 pb-3 border-b border-[#EADBCE]/70">
              {portalMode === 'storefront' && (
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      const el = document.getElementById('products');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl bg-white border border-[#EBE3D5] text-xs font-bold text-[#2B241B] hover:text-[#C9972B] active:scale-95 transition cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-[#C9972B]" />
                    <span>البحث</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      const el = document.getElementById('products');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl bg-white border border-[#EBE3D5] text-xs font-bold text-[#2B241B] hover:text-[#C9972B] active:scale-95 transition cursor-pointer"
                  >
                    <Heart className="w-4 h-4 text-[#C9972B]" />
                    <span>المفضلة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      if (onOpenCheckout) onOpenCheckout();
                    }}
                    className="relative flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl bg-[#FAF4E8] border border-[#E4D5B8] text-xs font-bold text-[#9A6817] active:scale-95 transition cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#C9972B]" />
                    <span>السلة</span>
                    {cartCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#C9972B] text-white text-[10px] font-black leading-none">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </div>
              )}

              {/* Customer / Merchant Account Actions inside Mobile Menu */}
              {customerUser ? (
                <div className="bg-white border border-[#EBE3D5] rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between border-b border-[#F5EFE6] pb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#FAF4E8] border border-[#E4D5B8] flex items-center justify-center shrink-0">
                        <UserIcon className="w-4 h-4 text-[#9A6817]" />
                      </div>
                      <div className="min-w-0">
                        {customerUser.company_name && (
                          <p className="text-[10px] text-[#9A6817] font-bold truncate">🏛️ {customerUser.company_name}</p>
                        )}
                        <p className="text-xs font-bold text-[#26221C] truncate">{customerUser.full_name}</p>
                        <p className="text-[10px] text-[#8C8275] truncate">{customerUser.phone || customerUser.email}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        if (onOpenCustomerOrders) onOpenCustomerOrders();
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#FAF7F2] border border-[#EBE3D5] text-[11px] font-bold text-[#4B4338] cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#C9972B]" />
                      <span>سجل الطلبات</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        if (onCustomerLogout) onCustomerLogout();
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-600 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    if (onOpenCustomerAuth) onOpenCustomerAuth();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#26221C] text-[#E2B84B] text-xs font-bold shadow-xs active:scale-98 transition cursor-pointer"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>تسجيل الدخول / حساب عميل</span>
                </button>
              )}
            </div>

            {portalMode === 'storefront' && (
              <div className="grid grid-cols-2 gap-2 pb-2.5 border-b border-[#EADBCE]/70">
                {storefrontMenuItems.map((item) => {
                  const isActive = activeMenuItem === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        handleMenuItemClick(item);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2 py-2.5 px-3 rounded-2xl text-xs font-bold transition text-right cursor-pointer ${
                        isActive
                          ? 'bg-[#26221C] text-[#E2B84B] shadow-sm'
                          : item.id === 'b2b'
                          ? 'text-[#9A6817] bg-[#FAF4E8] hover:bg-[#F3E7CE] border border-[#E4D5B8]'
                          : 'text-[#3D352E] hover:text-[#C9972B] hover:bg-white bg-white/80 border border-[#EBE3D5]'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-xl bg-[#F4EEE3] text-xs flex items-center justify-center shrink-0 border border-[#E8DEC8]">
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Mobile Shortcuts */}
            <div className="flex items-center justify-between text-xs pt-1 px-1 text-[#746A5D]">
              {portalMode === 'storefront' ? (
                <button
                  onClick={() => {
                    onNavigatePortal('wholesale');
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-1 font-bold text-[#9A6817] hover:underline cursor-pointer"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#C9972B]" />
                  <span>بوابة تجار الجملة B2B</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    onNavigatePortal('storefront');
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-1 font-bold text-[#26221C] hover:underline cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-[#C9972B]" />
                  <span>العودة لمتجر التجزئة</span>
                </button>
              )}

              <button
                onClick={() => {
                  window.open('https://wa.me/971504084006', '_blank');
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-1 font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                <span>خدمة العملاء VIP</span>
                <ArrowRight className="w-3 h-3 rotate-180 text-emerald-600" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
