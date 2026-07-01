/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Zap,
  Clock,
  Gift,
  Coins,
  Calendar,
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  X,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  Eye,
  EyeOff,
  Home,
  ShieldCheck,
  Instagram,
  Smartphone,
  User,
  Key,
  DollarSign,
  Menu,
  ChevronRight,
  Info,
  Check,
  HelpCircle,
  Share2,
  Globe,
  Copy,
  ExternalLink
} from 'lucide-react';
import { PRICELIST_DATA, CATEGORIES_CONFIG } from './data';
import { PricelistItem, CartItem, ServiceCategory, CheckoutFormData } from './types';
import logoBoyPeci from './assets/images/logo_boy_peci_1782820877848.jpg';

export default function App() {
  // Store States
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('joko');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'form'>('cart');
  const [showPassword, setShowPassword] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showJokiWarning, setShowJokiWarning] = useState(false);
  const [showShopClosedModal, setShowShopClosedModal] = useState(false);
  const [showTutorialModal, setShowTutorialModal] = useState(false);
  const [showIGModal, setShowIGModal] = useState(false);
  const [generatedOrderText, setGeneratedOrderText] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  // Memo for Joki execution estimations
  const jokiItemsEstimations = useMemo(() => {
    const items = cart.filter(cartItem => cartItem.item.category === 'joko' && !cartItem.item.isComingSoon);
    return items.map(cartItem => {
      let estimation = 'Menyesuaikan';
      const id = cartItem.item.id;
      if (id === 'joko_dds_300j') estimation = '1 Harian';
      else if (id === 'joko_dds_500j') estimation = '2 Harian';
      else if (id === 'joko_dds_700j') estimation = '3-4 Harian';
      else if (id === 'joko_dds_1m') estimation = '4-5 Harian';
      else if (id === 'joko_dds_2m') estimation = '7 -8 Harian';
      else if (id === 'joko_dds_5m') estimation = '10-14 Harian';
      else if (id === 'joko_cdid_10m') estimation = '10 Jam';
      else if (id === 'joko_cdid_20m') estimation = '20 Jam';
      else if (id === 'joko_cdid_50m') estimation = '1 Harian';
      else if (id === 'joko_cdid_100m') estimation = '3 Harian';
      else if (id === 'joko_cdid_200m') estimation = '6 Harian';
      else if (id === 'joko_cdid_400m') estimation = '10 Harian';

      return {
        name: cartItem.item.name,
        quantity: cartItem.quantity,
        estimation
      };
    });
  }, [cart]);

  // Form States
  const [formData, setFormData] = useState<CheckoutFormData>({
    usernameRoblox: '',
    passwordRoblox: '',
    uangSekarang: '',
    usernameInstagram: '',
  });

  // Form validation errors state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-dismiss toast
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Real-time WIB clock state
  const [wibTime, setWibTime] = useState<Date>(() => {
    const d = new Date();
    const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
    return new Date(utc + (3600000 * 7));
  });

  // Keep WIB clock updated and check if shop is closed
  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
      const currentWib = new Date(utc + (3600000 * 7));
      setWibTime(currentWib);

      // Check if closed (09:00 - 23:00 WIB are open hours)
      const hours = currentWib.getHours();
      if (hours < 9 || hours >= 23) {
        setShowShopClosedModal(true);
      }
    };

    // Run initially
    updateClock();

    // Update every second for smooth, real-time sync
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const isShopOpen = useMemo(() => {
    const hours = wibTime.getHours();
    return hours >= 9 && hours < 23;
  }, [wibTime]);

  const isDDSOpen = useMemo(() => {
    const hours = wibTime.getHours();
    return hours >= 9 && hours < 23;
  }, [wibTime]);

  const isRobuxInstantOpen = useMemo(() => {
    const hours = wibTime.getHours();
    return hours >= 12 && hours < 20;
  }, [wibTime]);

  // Utility to format currency in Rupiah
  const formatRupiah = (value: number) => {
    if (value === 0) return 'Gratis';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Determine cart items categories
  const hasJoko = useMemo(() => {
    return cart.some(item => item.item.category === 'joko');
  }, [cart]);

  const hasRobuxInstant = useMemo(() => {
    return cart.some(item => item.item.category === 'robux_instant');
  }, [cart]);

  const requiresPassword = useMemo(() => {
    return hasJoko || hasRobuxInstant;
  }, [hasJoko, hasRobuxInstant]);

  const hasGamepassOrRobux = useMemo(() => {
    return cart.some(item => item.item.category !== 'joko');
  }, [cart]);

  // Handle Cart Operations
  const addToCart = (item: PricelistItem) => {
    if (item.isComingSoon) return;

    setCart(prevCart => {
      const existingIndex = prevCart.findIndex(cartItem => cartItem.item.id === item.id);
      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += 1;
        setToastMessage(`Menambah jumlah: ${item.name}`);
        return updated;
      }
      setToastMessage(`Ditambahkan ke keranjang: ${item.name}`);
      return [...prevCart, { item, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId: string, amount: number) => {
    setCart(prevCart => {
      return prevCart
        .map(cartItem => {
          if (cartItem.item.id === itemId) {
            const newQty = cartItem.quantity + amount;
            return { ...cartItem, quantity: newQty };
          }
          return cartItem;
        })
        .filter(cartItem => cartItem.quantity > 0);
    });
  };

  const removeFromCart = (itemId: string, itemName: string) => {
    setCart(prevCart => prevCart.filter(cartItem => cartItem.item.id !== itemId));
    setToastMessage(`Dihapus dari keranjang: ${itemName}`);
  };

  const clearCart = () => {
    setCart([]);
    setToastMessage('Keranjang dikosongkan');
  };

  const cartCount = useMemo(() => {
    return cart.reduce((acc, curr) => acc + curr.quantity, 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, curr) => acc + (curr.item.price * curr.quantity), 0);
  }, [cart]);

  // Search filter
  const filteredItems = useMemo(() => {
    return PRICELIST_DATA.filter(item => {
      const matchesCategory = item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (item.subCategory && item.subCategory.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Group items by subcategory (for beautiful layout segmentation)
  const groupedItems = useMemo(() => {
    const groups: Record<string, PricelistItem[]> = {};
    filteredItems.forEach(item => {
      const sub = item.subCategory || 'Layanan Utama';
      if (!groups[sub]) groups[sub] = [];
      groups[sub].push(item);
    });
    return groups;
  }, [filteredItems]);

  // Handle Form Input Change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  // Validate form before Instagram redirection
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.usernameRoblox.trim()) {
      newErrors.usernameRoblox = 'Username Roblox wajib diisi!';
    }
    
    if (requiresPassword) {
      if (!formData.passwordRoblox || !formData.passwordRoblox.trim()) {
        newErrors.passwordRoblox = 'Password Roblox wajib diisi!';
      }
    }

    if (hasJoko) {
      if (!formData.uangSekarang || !formData.uangSekarang.trim()) {
        newErrors.uangSekarang = 'Info Uang Sekarang wajib diisi!';
      }
    }

    if (!formData.usernameInstagram || !formData.usernameInstagram.trim()) {
      newErrors.usernameInstagram = 'Username Instagram wajib diisi!';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit Order and Redirect to Instagram
  const handleCheckoutSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;

    if (hasJoko) {
      setShowJokiWarning(true);
    } else {
      executeCheckoutRedirect();
    }
  };

  const executeCheckoutRedirect = () => {
    setShowJokiWarning(false);
    
    // Generate Order Text
    let orderItemsText = '';
    cart.forEach((cartItem, index) => {
      orderItemsText += `${index + 1}. *${cartItem.item.name}* (x${cartItem.quantity}) - ${formatRupiah(cartItem.item.price * cartItem.quantity)}\n`;
    });

    let message = `Halo Admin Toko Entong, saya mau order:\n\n`;
    message += `${orderItemsText}\n`;
    message += `*Total Pembayaran:* ${formatRupiah(cartTotal)}\n\n`;

    if (hasJoko) {
      message += `Kode: *Joko Cash*\n\n`;
    }

    if (jokiItemsEstimations.length > 0) {
      message += `*Estimasi Waktu Joki:*\n`;
      jokiItemsEstimations.forEach(item => {
        message += `• ${item.name}: ${item.estimation}\n`;
      });
      message += `(Waktu pengerjaan manual bisa lebih cepat/lambat)\n\n`;
    }

    message += `*Data Akun:*\n`;
    message += `• Username Roblox: ${formData.usernameRoblox}\n`;

    if (requiresPassword) {
      message += `• Password Roblox: ${formData.passwordRoblox}\n`;
    }

    if (hasJoko) {
      message += `• Uang Sekarang di Game: ${formData.uangSekarang}\n`;
    }

    message += `• Username Instagram: ${formData.usernameInstagram}\n`;

    message += `\nTerima kasih, mohon segera diproses ya Admin! 😊🙏`;

    // Save message for modal
    setGeneratedOrderText(message);
    setShowIGModal(true);
    setIsCopied(false);

    // Try to auto-copy
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(message);
        setToastMessage('📋 Format order disalin otomatis!');
        setIsCopied(true);
      }
    } catch (err) {
      console.error('Auto-copy failed:', err);
    }
  };

  const handleManualCopy = () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(generatedOrderText);
        setIsCopied(true);
        setToastMessage('📋 Format order berhasil disalin!');
        return;
      }
    } catch (err) {
      console.error('Clipboard API error:', err);
    }

    // Fallback for older/unsupported devices
    try {
      const textArea = document.createElement('textarea');
      textArea.value = generatedOrderText;
      textArea.style.top = '0';
      textArea.style.left = '0';
      textArea.style.position = 'fixed';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (successful) {
        setIsCopied(true);
        setToastMessage('📋 Format order berhasil disalin!');
        return;
      }
    } catch (fallbackErr) {
      console.error('Fallback copy error:', fallbackErr);
    }

    setToastMessage('⚠️ Gagal menyalin otomatis. Silakan salin teks di bawah secara manual!');
  };

  // Active Category Config Object
  const activeCategoryConfig = useMemo(() => {
    return CATEGORIES_CONFIG.find(c => c.id === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="relative min-h-screen text-slate-100 font-sans overflow-x-hidden">
      {/* Animated gradient mesh background */}
      <div className="mesh-bg" />

      {/* Hero Header Glow background glow effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[600px] right-1/4 w-[400px] h-[400px] bg-cyan-600/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 relative z-10">
        
        {/* TOP BAR / NAVIGATION */}
        <header className="flex items-center justify-between p-3 sm:p-4 mb-6 sm:mb-8 border border-[#00d2ff]/10 glass-card rounded-2xl">
          <div className="flex items-center gap-2 sm:gap-3">
            <img src={logoBoyPeci} alt="Logo" className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover border border-[#00d2ff]/30 shadow-[0_0_15px_rgba(0,210,255,0.4)]" referrerPolicy="no-referrer" />
            <div>
              <h1 className="text-base sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-1 sm:gap-1.5">
                Toko Entong <span className="text-[#00d2ff] neon-text-blue">Store</span>
              </h1>
              <p className="text-[10px] sm:text-xs text-[#00d2ff]/80 font-medium hidden sm:block tracking-wide">ROBLOX JOKI & GIFT GAMEPASS</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href="https://ig.me/m/sientong.id" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-2 bg-gradient-to-r from-pink-500/10 to-purple-500/20 hover:from-pink-500/20 hover:to-purple-500/30 border border-pink-500/30 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 text-slate-200"
            >
              <Instagram className="w-4 h-4 text-pink-400" />
              <span>Hubungi Instagram</span>
            </a>
            
            {/* Interactive Cart Button */}
            <button 
              onClick={() => {
                setCheckoutStep('cart');
                setIsCartOpen(true);
              }}
              id="cart-trigger-button"
              className="relative p-3 rounded-xl bg-[#00d2ff]/10 border border-[#00d2ff]/30 hover:bg-[#00d2ff]/20 transition-all duration-300 flex items-center justify-center cursor-pointer shadow-lg shadow-[#00d2ff]/5 group"
            >
              <ShoppingCart className="w-6 h-6 text-[#00d2ff] group-hover:scale-110 transition-transform" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-rose-600 text-white font-extrabold text-xs w-6 h-6 rounded-full flex items-center justify-center border-2 border-[#030712] shadow-md"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </header>

        {/* HERO BANNER SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 items-stretch">
          
          {/* Welcome Card */}
          <div className="lg:col-span-7 rounded-3xl glass-card p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden group border-[#00d2ff]/20 shadow-xl shadow-[#00d2ff]/5">
            {/* Ambient inner glow */}
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#00d2ff]/15 rounded-full blur-2xl pointer-events-none" />
            
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00d2ff]/10 border border-[#00d2ff]/20 text-xs font-semibold text-[#00d2ff] mb-6 uppercase tracking-wider">
                <Zap className="w-3.5 h-3.5 text-[#00d2ff] fill-[#00d2ff]/20 animate-pulse" />
                <span>Pricelist Resmi & Aman</span>
              </div>
              
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
                Selamat Datang Di <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00d2ff] via-sky-400 to-indigo-400 neon-text-blue">
                  Toko Entong
                </span>
              </h2>
              
              <p className="text-lg sm:text-2xl font-bold text-[#00d2ff] neon-text-blue mb-6 flex items-center gap-2">
                🚀 Top Up Roblox Ga Pake Lama!
              </p>
              
              <p className="text-slate-400 text-sm max-w-xl leading-relaxed mb-6">
                Penyedia joki game simulator paling lancar, gift gamepass CDID dan DDS paling hemat, serta Robux 100% legal terpercaya. Proses kilat dan pengerjaan super rapi!
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl text-xs text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Anti-Minus & Legal</span>
              </div>
              <div className="flex items-center gap-2 bg-[#00d2ff]/10 border border-[#00d2ff]/20 px-3 py-2 rounded-xl text-xs text-[#00d2ff] font-semibold">
                <Clock className="w-4 h-4" />
                <span>Proses Cepat & Rapih</span>
              </div>
            </div>
          </div>

          {/* Operational Hours / Live Status */}
          <div className="lg:col-span-5 rounded-3xl glass-card p-6 sm:p-8 border-[#00d2ff]/10 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 tracking-wide uppercase">
                  <Clock className="w-5 h-5 text-[#00d2ff]" />
                  Waktu & Operasional Toko
                </h3>
                <span className="self-start sm:self-auto text-xs font-black text-[#00d2ff] bg-[#00d2ff]/10 border border-[#00d2ff]/20 px-3 py-1 rounded-xl font-mono shadow-[0_0_10px_rgba(0,210,255,0.1)]">
                  🕒 {wibTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':')} WIB
                </span>
              </div>
              
              <div className="space-y-4">
                {/* Store status row */}
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/40 border border-slate-800/50">
                  <span className="text-sm font-medium text-slate-400">Jam Operasional Toko:</span>
                  {isShopOpen ? (
                    <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      BUKA (09.00 - 23.00 WIB)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      TUTUP (09.00 - 23.00 WIB)
                    </span>
                  )}
                </div>

                {/* DDS status */}
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/40 border border-slate-800/50">
                  <span className="text-sm font-medium text-slate-400">Gamepass DDS:</span>
                  {isDDSOpen ? (
                    <span className="inline-flex items-center gap-1.5 bg-[#00d2ff]/10 text-[#00d2ff] border border-[#00d2ff]/20 px-3 py-1 rounded-full text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-[#00d2ff] animate-ping" />
                      BUKA (09.00 - 23.00 WIB)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      TUTUP (09.00 - 23.00 WIB)
                    </span>
                  )}
                </div>

                {/* Robux Instant status */}
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/40 border border-slate-800/50">
                  <span className="text-sm font-medium text-slate-400">Robux Instant (Via Login):</span>
                  {isRobuxInstantOpen ? (
                    <span className="inline-flex items-center gap-1.5 bg-sky-500/10 text-sky-400 border border-sky-500/20 px-3 py-1 rounded-full text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                      BUKA (12.00 - 20.00 WIB)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      TUTUP (12.00 - 20.00 WIB)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-2xl bg-[#00d2ff]/5 border border-[#00d2ff]/10 text-xs text-[#00d2ff] leading-relaxed flex gap-2.5 items-start">
              <Info className="w-4 h-4 text-[#00d2ff] shrink-0 mt-0.5" />
              <p>
                Semua transaksi diproses secara aman & cepat. Layanan Joki diproses secara manual sesuai antrean, mohon bersabar demi kenyamanan dan keamanan akun Anda.
              </p>
            </div>
          </div>

        </section>

        {/* TRUST & STATS BANNER */}
        <section className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Stat 1 */}
            <div className="relative overflow-hidden rounded-2xl border border-[#00d2ff]/15 bg-gradient-to-br from-[#091530] to-[#04091a] p-5 shadow-lg shadow-[#00d2ff]/2 flex items-center gap-4 group hover:border-[#00d2ff]/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#00d2ff]/5 rounded-full blur-xl group-hover:bg-[#00d2ff]/10 transition-all duration-300" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#00d2ff]/20 to-[#00d2ff]/5 border border-[#00d2ff]/30 flex items-center justify-center shadow-[0_0_15px_rgba(0,210,255,0.15)] shrink-0">
                <User className="w-6 h-6 text-[#00d2ff]" />
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">10.321+</h4>
                <p className="text-xs sm:text-sm text-slate-300 font-medium">Customer Sudah Beli</p>
              </div>
            </div>

            {/* Stat 2 */}
            <div className="relative overflow-hidden rounded-2xl border border-purple-500/15 bg-gradient-to-br from-[#120a2a] to-[#04091a] p-5 shadow-lg shadow-purple-500/2 flex items-center gap-4 group hover:border-purple-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-all duration-300" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-500/20 to-purple-500/5 border border-purple-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.15)] shrink-0">
                <CheckCircle className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">1.000+</h4>
                <p className="text-xs sm:text-sm text-slate-300 font-medium">Testimoni Terpercaya</p>
              </div>
            </div>

            {/* Stat 3 */}
            <div className="relative overflow-hidden rounded-2xl border border-amber-500/15 bg-gradient-to-br from-[#1c1210] to-[#04091a] p-5 shadow-lg shadow-amber-500/2 flex items-center gap-4 group hover:border-amber-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all duration-300" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500/20 to-amber-500/5 border border-amber-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.15)] shrink-0">
                <Zap className="w-6 h-6 text-amber-400 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">Rata-Rata Kirim</h4>
                <p className="text-xs sm:text-sm text-slate-300 font-medium">Kurang Dari 1 Jam ⚡</p>
              </div>
            </div>

          </div>
        </section>

        {/* SEARCH BAR & GENERAL INSTRUCTIONS */}
        <section className="mb-8">
          <div className="relative glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between border-blue-500/10">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-400/20">
                <Search className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">Cari Item Pricelist</h4>
                <p className="text-xs text-slate-400">Temukan joki, gamepass, atau robux impianmu dengan cepat</p>
              </div>
            </div>
            
            <div className="relative w-full md:max-w-md">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ketik nama item/nominal cash (contoh: 1 Miliar, Custom)..."
                className="w-full bg-[#050b18]/80 text-sm text-slate-200 placeholder-slate-500 border border-blue-500/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 rounded-xl py-3 pl-4 pr-10 outline-none transition-all duration-300"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* CATEGORY NAV / FILTER */}
        <section className="mb-8">
          <h3 className="text-base font-bold text-sky-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span>●</span> PILIH KATEGORI LAYANAN
          </h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {CATEGORIES_CONFIG.map((category) => {
              const isActive = selectedCategory === category.id;
              
              // Map icons dynamically
              const getIcon = (iconName: string) => {
                switch (iconName) {
                  case 'Zap': return <Zap className={`w-5 h-5 ${isActive ? 'text-black' : 'text-[#00d2ff]'}`} />;
                  case 'Clock': return <Clock className={`w-5 h-5 ${isActive ? 'text-black' : 'text-[#00d2ff]'}`} />;
                  case 'Gift': return <Gift className={`w-5 h-5 ${isActive ? 'text-black' : 'text-[#00d2ff]'}`} />;
                  case 'Coins': return <Coins className={`w-5 h-5 ${isActive ? 'text-black' : 'text-[#00d2ff]'}`} />;
                  case 'Calendar': return <Calendar className={`w-5 h-5 ${isActive ? 'text-black' : 'text-[#00d2ff]'}`} />;
                  default: return <Home className="w-5 h-5 text-[#00d2ff]" />;
                }
              };

              return (
                <button
                  key={category.id}
                  onClick={() => {
                    setSelectedCategory(category.id as ServiceCategory);
                    setSearchQuery(''); // clear search when category shifts
                  }}
                  className={`relative p-3 sm:p-4 rounded-2xl text-left transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer group h-28 sm:h-32 ${
                    isActive 
                      ? 'bg-gradient-to-tr from-[#00d2ff] to-blue-500 border-[#00d2ff] shadow-[0_0_20px_rgba(0,210,255,0.4)] scale-[1.02] text-black font-extrabold' 
                      : 'glass-card hover:border-[#00d2ff]/40 hover:bg-[#050505]/40 text-slate-300'
                  }`}
                >
                  {/* Glowing ambient decoration inside active */}
                  {isActive && (
                    <div className="absolute -right-5 -bottom-5 w-16 h-16 bg-white/20 rounded-full blur-xl" />
                  )}

                  <div className="flex items-center justify-between w-full">
                    <div className={`p-2.5 rounded-xl ${isActive ? 'bg-black/10' : 'bg-[#00d2ff]/10'}`}>
                      {getIcon(category.icon)}
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 font-bold rounded-md ${
                      isActive 
                        ? 'bg-black/10 text-black' 
                        : 'bg-[#00d2ff]/10 text-[#00d2ff]'
                    }`}>
                      {category.badge}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className={`text-xs font-semibold ${isActive ? 'text-black/70' : 'text-slate-400'} flex items-center gap-1.5`}>
                      <span>ROBLOX</span>
                      {category.id === 'robux_instant' && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-extrabold ${isActive ? 'bg-black/20 text-black' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/20'}`}>
                          VIA LOGIN
                        </span>
                      )}
                      {category.id === 'robux_5hari' && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-extrabold ${isActive ? 'bg-black/20 text-black' : 'bg-sky-500/20 text-sky-300 border border-sky-500/20'}`}>
                          VIA GP
                        </span>
                      )}
                    </p>
                    <h4 className={`text-sm font-bold tracking-tight line-clamp-1 ${isActive ? 'text-black' : 'text-white'}`}>{category.name}</h4>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* WARNINGS & DISCLAIMERS FOR ACTIVE CATEGORY */}
        <AnimatePresence mode="wait">
          {activeCategoryConfig && (
            <motion.section
              key={selectedCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8"
            >
              {/* Joko Category Specific Disclaimer */}
              {selectedCategory === 'joko' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm leading-relaxed flex gap-3 shadow-lg">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <span className="font-extrabold text-amber-400 uppercase tracking-wider block mb-1">Pemberitahuan Penting:</span>
                    <p className="font-medium">
                      ⚠️ Info: Layanan Joko memerlukan login ke akun kamu dan butuh waktu proses pengerjaan (tidak instan langsung masuk).
                    </p>
                  </div>
                </div>
              )}

              {/* General description for others */}
              {selectedCategory !== 'joko' && (
                <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-400/20 text-blue-200 text-sm flex gap-3 items-center">
                  <Info className="w-5 h-5 text-blue-400 shrink-0" />
                  <p>{activeCategoryConfig.description}</p>
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {/* PRICELIST GRID SECTION */}
        <section className="mb-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h3 className="text-xl font-bold text-white tracking-wide uppercase flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              DAFTAR HARGA {activeCategoryConfig?.name}
            </h3>
            
            {searchQuery && (
              <span className="text-xs bg-blue-500/20 border border-blue-400/20 px-3 py-1 rounded-full text-blue-300">
                Ditemukan {filteredItems.length} hasil untuk "{searchQuery}"
              </span>
            )}
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-3xl glass-card py-16 px-4 text-center border-blue-500/10">
              <AlertTriangle className="w-12 h-12 text-blue-400/60 mx-auto mb-4" />
              <h4 className="text-lg font-bold text-slate-200 mb-1">Item Tidak Ditemukan</h4>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Coba gunakan kata kunci pencarian lain atau pilih kategori layanan di atas.
              </p>
            </div>
          ) : (
            // Group and map item categories beautifully
            <div className="space-y-10">
              {Object.keys(groupedItems).map((subCatName) => {
                const itemsInSub = groupedItems[subCatName];
                
                return (
                  <div key={subCatName} className="space-y-4">
                    {/* Subcategory title banner */}
                    <div className="flex items-center gap-2.5 pb-2 border-b border-blue-500/15">
                      <ChevronRight className="w-5 h-5 text-blue-400" />
                      <h4 className="text-base font-extrabold text-blue-100 tracking-wide uppercase">
                        {subCatName}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {itemsInSub.map((item) => {
                        const inCartItem = cart.find(c => c.item.id === item.id);
                        
                        // Coming soon render
                        if (item.isComingSoon) {
                          return (
                            <div 
                              key={item.id}
                              className="relative rounded-2xl glass-card border-slate-800/40 p-5 opacity-65 flex flex-col justify-between overflow-hidden"
                            >
                              <div className="absolute right-3 top-3 bg-slate-900 border border-slate-700/60 text-[10px] px-2 py-0.5 rounded-md font-extrabold uppercase text-slate-400 tracking-wider">
                                Segera Hadir
                              </div>
                              <div>
                                <h5 className="font-bold text-slate-300 text-base mb-1">{item.name}</h5>
                                <p className="text-xs text-slate-500">Kategori: {activeCategoryConfig?.name}</p>
                              </div>
                              <div className="mt-6 flex items-center justify-between">
                                <span className="font-mono text-xs font-semibold text-slate-500">BELUM TERSEDIA</span>
                                <button
                                  disabled
                                  className="px-4 py-2 bg-slate-800 text-slate-500 border border-slate-700 rounded-xl text-xs font-extrabold uppercase"
                                >
                                  🔒 Soon
                                </button>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div 
                            key={item.id}
                            className={`rounded-2xl glass-card p-5 flex flex-col justify-between glass-card-hover relative overflow-hidden group ${
                              inCartItem 
                                ? 'border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)] bg-slate-950/60' 
                                : ''
                            }`}
                          >
                            {/* Accent line top */}
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-blue-500/0 group-hover:via-blue-400/50 transition-all duration-300" />
                            
                            {/* Badges or tags inside */}
                            {inCartItem && (
                              <div className="absolute top-3 right-3 bg-blue-500 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase flex items-center gap-1 shadow-md shadow-blue-500/20">
                                <Check className="w-3 h-3" />
                                <span>{inCartItem.quantity} Pesanan</span>
                              </div>
                            )}

                            <div>
                              <span className="text-[10px] px-2 py-0.5 bg-blue-500/10 text-blue-300 rounded-md font-bold uppercase tracking-wider inline-block mb-2">
                                {item.itemType === 'cash' ? '💵 Cash Sim' : item.itemType === 'gp' ? '🎟️ Gamepass' : item.itemType === 'robux' ? '🪙 Robux' : '🛒 Layanan'}
                              </span>
                              
                              <h5 className="font-extrabold text-white text-base leading-snug group-hover:text-blue-300 transition-colors mb-1">
                                {item.name}
                              </h5>
                              <p className="text-[11px] text-slate-400 font-medium">
                                Toko Entong Official • Aman & Legal
                              </p>
                            </div>

                            <div className="mt-6 flex items-center justify-between pt-4 border-t border-blue-500/10">
                              <div className="flex flex-col">
                                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Harga</span>
                                <span className="text-lg font-mono font-extrabold text-sky-400">
                                  {formatRupiah(item.price)}
                                </span>
                              </div>

                              {/* Tactile Big Kid-Friendly Button */}
                              {inCartItem ? (
                                <div className="flex items-center bg-slate-900 border border-[#00d2ff]/30 rounded-xl p-1 shadow-inner">
                                  <button
                                    onClick={() => updateQuantity(item.id, -1)}
                                    className="w-8 h-8 rounded-lg bg-[#00d2ff]/10 hover:bg-[#00d2ff]/20 text-[#00d2ff] flex items-center justify-center font-bold text-lg cursor-pointer transition-colors"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <span className="px-3 font-mono font-bold text-sm text-[#00d2ff] min-w-[20px] text-center">
                                    {inCartItem.quantity}
                                  </span>
                                  <button
                                    onClick={() => updateQuantity(item.id, 1)}
                                    className="w-8 h-8 rounded-lg bg-[#00d2ff]/10 hover:bg-[#00d2ff]/20 text-[#00d2ff] flex items-center justify-center font-bold text-lg cursor-pointer transition-colors"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => addToCart(item)}
                                  className="px-4 py-2.5 rounded-xl bg-[#00d2ff] text-[#050505] font-extrabold text-xs tracking-wide uppercase hover:bg-[#33e0ff] active:scale-95 transition-all shadow-md shadow-[#00d2ff]/20 cursor-pointer flex items-center gap-1.5"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Tambah ke Keranjang</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* TIME SCHEDULE & POLICY SUMMARY */}
        <section className="mt-12 glass-card rounded-3xl p-6 sm:p-8 border-blue-500/10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Clock className="w-5 h-5 text-blue-400" />
              Jam Operasional & Proses Toko
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              Toko Entong aktif memproses pesanan setiap hari sesuai dengan jadwal proses masing-masing kategori di bawah ini.
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-medium">
              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-900">
                <p className="text-slate-400 uppercase font-bold text-[10px] tracking-wide">JAM OPERASIONAL TOKO</p>
                <p className="text-white mt-1">Setiap Hari (09:00 - 23:00 WIB)</p>
              </div>
              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-900">
                <p className="text-slate-400 uppercase font-bold text-[10px] tracking-wide">PROSES GAMEPASS DDS</p>
                <p className="text-white mt-1">Setiap Hari (09:00 - 23:00 WIB)</p>
              </div>
              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-900">
                <p className="text-slate-400 uppercase font-bold text-[10px] tracking-wide">PROSES ROBUX INSTANT</p>
                <p className="text-white mt-1">Setiap Hari (12:00 - 20:00 WIB)</p>
              </div>
              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-900">
                <p className="text-slate-400 uppercase font-bold text-[10px] tracking-wide">PENGIRIMAN JOKI</p>
                <p className="text-white mt-1">Sesuai Antrean / Sabar</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <h4 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2 uppercase tracking-wider">
                <Info className="w-5 h-5 text-blue-400" />
                Kebijakan Transaksi
              </h4>
              <ul className="space-y-3.5 text-sm text-slate-300 leading-relaxed font-medium">
                <li className="flex items-start gap-2.5">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold mt-0.5">1</span>
                  <span>Transaksi resmi hanya diproses melalui admin Instagram resmi kami <span className="font-extrabold text-pink-400">@sientong.id</span>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold mt-0.5">2</span>
                  <span>Pastikan memasukkan <span className="font-extrabold text-blue-300">Username Roblox</span> secara lengkap & akurat untuk menghindari salah kirim.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold mt-0.5">3</span>
                  <span>Setelah mengklik Pesan, format order otomatis akan disalin. Silakan tempelkan (paste) format tersebut langsung ke DM Instagram kami.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-16 text-center border-t border-[#00d2ff]/10 pt-8 pb-4 text-slate-500 text-xs font-medium">
          {/* Social Media Section */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
            <a
              href="https://www.instagram.com/sientong.id"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#00d2ff]/5 border border-[#00d2ff]/20 hover:border-[#00d2ff]/60 hover:bg-[#00d2ff]/10 px-4 py-2 rounded-2xl transition-all duration-300 text-slate-300 hover:text-[#00d2ff]"
            >
              <Instagram className="w-4 h-4 text-[#00d2ff]" />
              <span>Instagram @sientong.id</span>
            </a>
            <a
              href="https://www.tiktok.com/@sientong.id"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#00d2ff]/5 border border-[#00d2ff]/20 hover:border-[#00d2ff]/60 hover:bg-[#00d2ff]/10 px-4 py-2 rounded-2xl transition-all duration-300 text-slate-300 hover:text-[#00d2ff]"
            >
              <Share2 className="w-4 h-4 text-[#00d2ff]" />
              <span>TikTok @sientong.id</span>
            </a>
            <a
              href="https://whatsapp.com/channel/0029Vb8UNHf4NVisBt9LY61B"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-emerald-500/5 border border-emerald-500/20 hover:border-emerald-500/60 hover:bg-emerald-500/10 px-4 py-2 rounded-2xl transition-all duration-300 text-slate-300 hover:text-emerald-400"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Saluran WhatsApp</span>
            </a>
          </div>

          <p>© 2026 TOKO ENTONG — AMAN, CEPAT DAN TERPERCAYA. POWERED BY SIENTONG.ID</p>
          <p className="mt-2 text-[10px] text-slate-600">Created with Love. Perfect for mobile and PC view.</p>
        </footer>

      </div>

      {/* FLOATING ACTION BUTTONS */}
      {/* 1. Floating Help Button (Instagram) */}
      <div className="fixed bottom-6 left-6 z-40">
        <a
          href="https://ig.me/m/sientong.id"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-extrabold text-sm px-4 py-3 rounded-full shadow-[0_4px_20px_rgba(236,72,153,0.4)] hover:shadow-[0_4px_25px_rgba(236,72,153,0.6)] active:scale-95 transition-all duration-300 group"
          title="Butuh Bantuan? Hubungi Instagram @sientong.id"
        >
          <div className="relative w-5 h-5 flex items-center justify-center bg-white/20 rounded-full">
            <Instagram className="w-3 h-3 text-white group-hover:scale-110 transition-transform" />
          </div>
          <span className="tracking-wide hidden sm:inline">Hubungi Instagram</span>
          <span className="tracking-wide sm:hidden">Instagram</span>
        </a>
      </div>

      {/* 2. Floating Cart Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => {
            setCheckoutStep('cart');
            setIsCartOpen(true);
          }}
          className="flex items-center gap-2.5 bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-extrabold text-sm p-4 rounded-full shadow-[0_4px_25px_rgba(59,130,246,0.5)] hover:shadow-[0_4px_30px_rgba(59,130,246,0.7)] active:scale-95 transition-all duration-300 group cursor-pointer"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5 text-white group-hover:rotate-12 transition-transform" />
            {cartCount > 0 && (
              <span className="absolute -top-3.5 -right-3.5 bg-rose-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-md">
                {cartCount}
              </span>
            )}
          </div>
          <span className="hidden sm:inline uppercase tracking-wider text-xs">Keranjangku ({formatRupiah(cartTotal)})</span>
        </button>
      </div>

      {/* TOAST NOTIFICATION CONTAINER */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 border border-blue-500/30 shadow-[0_4px_25px_rgba(59,130,246,0.3)] backdrop-blur-md text-white text-sm font-bold py-3.5 px-6 rounded-2xl flex items-center gap-2.5"
          >
            <CheckCircle className="w-4 h-4 text-sky-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DRAWER MODAL (CART & CHECKOUT FORM) */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            {/* Dark blur backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-[#02040a] z-50 backdrop-blur-xs"
            />

            {/* Sidebar drawer panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-[#080d1a] border-l border-blue-500/15 z-50 shadow-2xl flex flex-col justify-between"
            >
              {/* Header */}
              <div className="p-5 border-b border-blue-500/10 flex items-center justify-between bg-[#040811]">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-lg tracking-wide uppercase">
                      {checkoutStep === 'cart' ? 'Keranjang Pesanan' : 'Formulir Pembelian'}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">Toko Entong Game Store</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable content area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* STEP 1: CART LIST VIEW */}
                {checkoutStep === 'cart' && (
                  <>
                    {cart.length === 0 ? (
                      <div className="py-20 text-center">
                        <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/15 flex items-center justify-center mx-auto mb-4">
                          <ShoppingCart className="w-8 h-8 text-blue-400" />
                        </div>
                        <h4 className="text-base font-bold text-slate-300">Keranjang Masih Kosong</h4>
                        <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                          Silakan kembali ke daftar harga, pilih kategori, lalu tambahkan item top up favoritmu!
                        </p>
                        <button
                          onClick={() => setIsCartOpen(false)}
                          className="mt-6 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider transition-all"
                        >
                          Cari Pricelist
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Daftar Item ({cartCount})</span>
                          <button
                            onClick={clearCart}
                            className="text-xs text-rose-400 hover:text-rose-300 font-extrabold flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Kosongkan</span>
                          </button>
                        </div>

                        {/* List items */}
                        <div className="space-y-3">
                          {cart.map((cartItem) => (
                            <div 
                              key={cartItem.item.id}
                              className="p-4 rounded-2xl bg-slate-950/60 border border-blue-500/10 hover:border-blue-500/25 transition-all flex items-center justify-between gap-4"
                            >
                              <div className="flex-1 min-w-0">
                                <span className="text-[9px] px-1.5 py-0.5 bg-blue-500/10 text-blue-300 rounded-md font-bold uppercase tracking-wider inline-block mb-1">
                                  {cartItem.item.category === 'joko' ? 'JOKI' : 'GIFT GAMEPASS/ROBUX'}
                                </span>
                                <h5 className="font-extrabold text-white text-sm tracking-tight truncate">
                                  {cartItem.item.name}
                                </h5>
                                <p className="text-xs text-slate-400 mt-0.5">
                                  Harga: {formatRupiah(cartItem.item.price)}
                                </p>
                              </div>

                              <div className="flex flex-col items-end gap-2 shrink-0">
                                <span className="font-mono text-sm font-extrabold text-sky-400">
                                  {formatRupiah(cartItem.item.price * cartItem.quantity)}
                                </span>
                                
                                <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                                  <button
                                    onClick={() => updateQuantity(cartItem.item.id, -1)}
                                    className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 flex items-center justify-center font-bold text-xs"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="px-1.5 font-mono font-bold text-xs text-white">
                                    {cartItem.quantity}
                                  </span>
                                  <button
                                    onClick={() => updateQuantity(cartItem.item.id, 1)}
                                    className="w-6 h-6 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 flex items-center justify-center font-bold text-xs"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Order Summary box */}
                        <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-400/15 space-y-3 mt-6">
                          <h6 className="font-bold text-white text-xs uppercase tracking-wider">Rincian Total</h6>
                          <div className="flex justify-between text-xs text-slate-400">
                            <span>Subtotal Pesanan:</span>
                            <span>{formatRupiah(cartTotal)}</span>
                          </div>
                          <div className="flex justify-between text-xs text-slate-400">
                            <span>Biaya Admin / Layanan:</span>
                            <span className="text-emerald-400 font-bold">Rp 0 (Gratis)</span>
                          </div>
                          <div className="pt-2 border-t border-blue-500/15 flex justify-between items-center text-sm font-extrabold">
                            <span className="text-white">Total Pembayaran:</span>
                            <span className="text-lg text-sky-400 font-mono">{formatRupiah(cartTotal)}</span>
                          </div>
                        </div>

                        {/* Order Warnings & Disclaimers inside Cart */}
                        {hasJoko && (
                          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs flex gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <p>
                              <span className="font-bold">Order Joko Terdeteksi:</span> Layanan Joko butuh login Roblox. Kamu wajib mengisi Username dan Password Roblox di form berikutnya.
                            </p>
                          </div>
                        )}
                        {hasGamepassOrRobux && !hasJoko && (
                          <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-300 text-xs flex gap-2">
                            <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                            <p>
                              <span className="font-bold">Order Non-Joki Terdeteksi:</span> Layanan Gamepass/Robux membutuhkan Username Roblox untuk pengiriman, serta nomor WA kamu untuk dikonfirmasi.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* STEP 2: DYNAMIC FORM VIEW */}
                {checkoutStep === 'form' && (
                  <form onSubmit={handleCheckoutSubmit} className="space-y-5">
                    <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-900/60 mb-2">
                      <span className="text-xs text-slate-400 block mb-1">Total Transaksi</span>
                      <span className="text-xl font-mono font-extrabold text-sky-400">{formatRupiah(cartTotal)}</span>
                      <span className="text-[10px] text-slate-400 block mt-1">Item dipesan: {cart.map(c => `${c.item.name} (${c.quantity}x)`).join(', ')}</span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                      Isi Data Pengiriman & Akun
                    </h4>

                    {/* FIELD: USERNAME ROBLOX (All cases) */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-blue-400" />
                        <span>Username Roblox</span>
                        <span className="text-rose-400 font-bold">*</span>
                      </label>
                      <input
                        type="text"
                        name="usernameRoblox"
                        value={formData.usernameRoblox}
                        onChange={handleInputChange}
                        placeholder="Contoh: EntongGamer99"
                        className={`w-full bg-[#050b18] text-sm text-slate-200 border rounded-xl p-3.5 outline-none transition-all duration-300 ${
                          errors.usernameRoblox 
                            ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30' 
                            : 'border-blue-500/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30'
                        }`}
                      />
                      {errors.usernameRoblox ? (
                        <p className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                          <span>⚠️</span> {errors.usernameRoblox}
                        </p>
                      ) : (
                        <p className="text-[10px] text-slate-500">
                          Pastikan username benar dan huruf besar/kecilnya sesuai.
                        </p>
                      )}
                    </div>

                    {/* FIELD: PASSWORD ROBLOX (Conditional) */}
                    {requiresPassword && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Key className="w-3.5 h-3.5 text-blue-400" />
                          <span>Password Roblox</span>
                          <span className="text-rose-400 font-bold">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="passwordRoblox"
                            value={formData.passwordRoblox}
                            onChange={handleInputChange}
                            placeholder="Masukkan Password Akun Roblox Anda"
                            className={`w-full bg-[#050b18] text-sm text-slate-200 border rounded-xl p-3.5 pr-12 outline-none transition-all duration-300 ${
                              errors.passwordRoblox 
                                ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30' 
                                : 'border-blue-500/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {errors.passwordRoblox ? (
                          <p className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                            <span>⚠️</span> {errors.passwordRoblox}
                          </p>
                        ) : (
                          <p className="text-[10px] text-amber-400 font-semibold leading-relaxed">
                            🔒 Aman 100% rahasia dan langsung diproses aman. Harap nonaktifkan verifikasi 2 langkah (2FA) sementara demi kelancaran proses.
                          </p>
                        )}
                      </div>
                    )}

                    {/* FIELD: UANG SEKARANG DI GAME (Joko only) */}
                    {hasJoko && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-blue-400" />
                          <span>Uang Sekarang di Game</span>
                          <span className="text-rose-400 font-bold">*</span>
                        </label>
                        <input
                          type="text"
                          name="uangSekarang"
                          value={formData.uangSekarang}
                          onChange={handleInputChange}
                          placeholder="Contoh: 50 Juta Cash / 1M Cash CDID"
                          className={`w-full bg-[#050b18] text-sm text-slate-200 border rounded-xl p-3.5 outline-none transition-all duration-300 ${
                            errors.uangSekarang 
                              ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30' 
                              : 'border-blue-500/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30'
                          }`}
                        />
                        {errors.uangSekarang ? (
                          <p className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                            <span>⚠️</span> {errors.uangSekarang}
                          </p>
                        ) : (
                          <p className="text-[10px] text-slate-500">
                            Isi jumlah koin/cash yang sedang kamu miliki di dalam game sekarang.
                          </p>
                        )}
                      </div>
                    )}

                    {/* FIELD: USERNAME INSTAGRAM (Always) */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Instagram className="w-3.5 h-3.5 text-pink-400" />
                        <span>Username Instagram Aktif</span>
                        <span className="text-rose-400 font-bold">*</span>
                      </label>
                      <input
                        type="text"
                        name="usernameInstagram"
                        value={formData.usernameInstagram}
                        onChange={handleInputChange}
                        placeholder="Contoh: @sientong.id atau username_kamu"
                        className={`w-full bg-[#050b18] text-sm text-slate-200 border rounded-xl p-3.5 outline-none transition-all duration-300 ${
                          errors.usernameInstagram 
                            ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30' 
                            : 'border-blue-500/20 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30'
                        }`}
                      />
                      {errors.usernameInstagram ? (
                        <p className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                          <span>⚠️</span> {errors.usernameInstagram}
                        </p>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          <p className="text-[10px] text-slate-500">
                            Isi username IG Anda yang bisa dihubungi admin untuk konfirmasi transaksi.
                          </p>
                          <button
                            type="button"
                            onClick={() => setShowTutorialModal(true)}
                            className="self-start text-[11px] font-bold text-pink-400 hover:text-pink-300 transition-colors flex items-center gap-1 bg-pink-500/10 border border-pink-500/20 px-2.5 py-1 rounded-lg cursor-pointer"
                          >
                            <HelpCircle className="w-3 h-3" />
                            <span>Belum punya IG? Klik Panduan Gampang Buat Akun IG Anak-Anak! 📖✨</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* JOKO MANDATORY CODE DISCLOSURE */}
                    {hasJoko && (
                      <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-400/15 text-xs text-sky-300 flex gap-2">
                        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                        <p>
                          ⚠️ Transaksi memuat item <span className="font-extrabold text-white">Joko</span>. Format order Instagram otomatis akan menyematkan kode rahasia <span className="font-extrabold text-blue-400 text-sm">"Joko Cash"</span> untuk prioritas antrean pengerjaan kilat.
                        </p>
                      </div>
                    )}
                  </form>
                )}

              </div>

              {/* FOOTER ACTION BUTTONS OF DRAWER */}
              <div className="p-5 border-t border-blue-500/10 bg-[#040811]">
                
                {checkoutStep === 'cart' && cart.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-400 font-semibold">Total Belanja:</span>
                      <span className="text-lg font-mono font-extrabold text-sky-400">{formatRupiah(cartTotal)}</span>
                    </div>
                    
                    <button
                      onClick={() => setCheckoutStep('form')}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-blue-500/25 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Lanjut ke Pengisian Formulir</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}

                {checkoutStep === 'form' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setCheckoutStep('cart')}
                        className="col-span-1 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 font-extrabold text-xs uppercase tracking-wider transition-all hover:bg-slate-800 cursor-pointer"
                      >
                        Kembali
                      </button>
                      
                      <button
                        type="button"
                        onClick={handleCheckoutSubmit}
                        className="col-span-2 py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-pink-500/25 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Instagram className="w-4 h-4" />
                        <span>Kirim ke Instagram DM</span>
                      </button>
                    </div>

                    <p className="text-[10px] text-center text-slate-500 mt-2">
                      Dengan mengklik tombol, format order otomatis disalin dan membuka DM Instagram @sientong.id.
                    </p>
                  </div>
                )}

              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* JOKI MANUAL PROCESSING WARNING MODAL */}
      <AnimatePresence>
        {showJokiWarning && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowJokiWarning(false)}
              className="absolute inset-0 bg-[#050505] backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#0b1329] border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-[0_0_40px_rgba(245,158,11,0.2)] text-center overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Decorative top warning light */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500" />
              
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.2)] shrink-0">
                <AlertTriangle className="w-7 h-7 text-amber-400 animate-pulse" />
              </div>

              <h3 className="text-xl font-extrabold text-white tracking-tight mb-2 shrink-0">
                ⚠️ Peringatan Layanan Joki
              </h3>
              
              <div className="overflow-y-auto space-y-4 mb-6 pr-1 text-left">
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  Harap diperhatikan: Akun Joki Anda akan diproses secara <span className="text-amber-400 font-extrabold">MANUAL</span> oleh admin. Mohon sabar mengantre dan tidak login ke akun Roblox Anda selama proses pengerjaan demi kelancaran pengisian!
                </p>

                {jokiItemsEstimations.length > 0 && (
                  <div className="bg-[#050914] border border-amber-500/15 rounded-2xl p-4 space-y-3">
                    <h4 className="text-[11px] font-extrabold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Estimasi Waktu Pengerjaan</span>
                    </h4>
                    <div className="space-y-2 border-b border-slate-800/60 pb-3">
                      {jokiItemsEstimations.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <span className="text-slate-300 font-semibold">{item.name} {item.quantity > 1 ? `(x${item.quantity})` : ''}</span>
                          <span className="text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/20 font-bold">{item.estimation}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-amber-300/90 leading-relaxed">
                      ⚠️ <span className="font-extrabold text-white">BISA LEBIH CEPAT / LAMBAT:</span> Karena dikerjakan secara manual, waktu pengerjaan bisa lebih cepat bahkan lebih lambat dari estimasi di atas tergantung antrean orderan dan kondisi server game.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2.5 shrink-0">
                <button
                  onClick={executeCheckoutRedirect}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/25 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  <Check className="w-4 h-4" />
                  <span>Setuju, Lanjutkan Order</span>
                </button>

                <button
                  onClick={() => setShowJokiWarning(false)}
                  className="w-full py-3 px-6 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Kembali & Edit Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* INSTAGRAM TUTORIAL MODAL FOR KIDS */}
      <AnimatePresence>
        {showTutorialModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTutorialModal(false)}
              className="absolute inset-0 bg-[#020617]/95 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#0b0e1e] border-2 border-pink-500/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(236,72,153,0.2)] text-left overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Decorative top warning light */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />
              
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center">
                    <Instagram className="w-5 h-5 text-pink-400" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                      Panduan Buat Akun IG
                    </h3>
                    <p className="text-[10px] sm:text-xs text-pink-400 font-bold">
                      Khusus Anak-Anak & Pemula 🧸✨
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowTutorialModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800/80 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="overflow-y-auto space-y-4 pr-1 flex-1 py-1">
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-300 text-xs flex gap-2.5 items-start">
                  <span className="text-lg">👨‍👩‍👦</span>
                  <p className="font-semibold leading-relaxed">
                    <span className="font-extrabold text-white">Adik-adik:</span> Sebelum mendaftar, harap <span className="font-extrabold text-amber-400">minta bantuan/izin ke Orang Tua</span> kamu ya, agar dibimbing cara membuatnya dengan aman!
                  </p>
                </div>

                {/* Step 1 */}
                <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl relative">
                  <span className="absolute top-3 right-4 text-xs font-black text-pink-500/30 bg-pink-500/5 px-2 py-0.5 rounded-full border border-pink-500/10">LANGKAH 1</span>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">📲</span>
                    <div>
                      <h4 className="text-sm font-extrabold text-white">Download Aplikasi Instagram</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Buka HP/Tablet kamu, lalu cari aplikasi bernama <span className="text-white font-bold">Instagram</span> di toko aplikasi:
                      </p>
                      <ul className="list-disc list-inside text-xs text-slate-400 mt-1.5 space-y-1 pl-1">
                        <li>Pengguna Android: cari di <span className="text-emerald-400 font-bold">Google Play Store</span></li>
                        <li>Pengguna iPhone/iPad: cari di <span className="text-sky-400 font-bold">App Store</span></li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl relative">
                  <span className="absolute top-3 right-4 text-xs font-black text-pink-500/30 bg-pink-500/5 px-2 py-0.5 rounded-full border border-pink-500/10">LANGKAH 2</span>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">✍️</span>
                    <div>
                      <h4 className="text-sm font-extrabold text-white">Daftar / Buat Akun Baru</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Buka aplikasi Instagram yang sudah kamu download, lalu ikuti langkah ini:
                      </p>
                      <ol className="list-decimal list-inside text-xs text-slate-400 mt-2 space-y-1.5 pl-1">
                        <li>Klik tombol <span className="text-white font-extrabold">"Buat Akun Baru"</span> (Sign Up)</li>
                        <li>Masukkan <span className="text-white font-bold">Nomor HP</span> atau <span className="text-white font-bold">Email</span> aktif milikmu (atau milik orang tuamu)</li>
                        <li>Masukkan kode OTP yang dikirim ke HP/Email tadi</li>
                      </ol>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl relative">
                  <span className="absolute top-3 right-4 text-xs font-black text-pink-500/30 bg-pink-500/5 px-2 py-0.5 rounded-full border border-pink-500/10">LANGKAH 3</span>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">📛</span>
                    <div>
                      <h4 className="text-sm font-extrabold text-white">Tentukan Nama & Username</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Pilih nama panggilanmu dan buat nama pengguna unik (Username):
                      </p>
                      <ul className="list-disc list-inside text-xs text-slate-400 mt-1.5 space-y-1 pl-1">
                        <li><span className="text-white font-bold">Nama Lengkap:</span> Tulis nama panggilanmu</li>
                        <li><span className="text-white font-bold">Username:</span> Contoh <span className="text-pink-400 font-bold">@budi_ganteng123</span> (nama ini yang nanti dimasukkan di kolom form pemesanan!)</li>
                        <li><span className="text-white font-bold">Password:</span> Buat kata sandi yang mudah kamu ingat, catat di kertas agar tidak lupa!</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl relative">
                  <span className="absolute top-3 right-4 text-xs font-black text-pink-500/30 bg-pink-500/5 px-2 py-0.5 rounded-full border border-pink-500/10">LANGKAH 4</span>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">🎉</span>
                    <div>
                      <h4 className="text-sm font-extrabold text-white">Selesai! Kamu Siap Order</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Akun Instagram kamu sudah siap! Sekarang kamu bisa belanja di Toko Entong dengan gampang:
                      </p>
                      <ol className="list-decimal list-inside text-xs text-slate-400 mt-2 space-y-1.5 pl-1">
                        <li>Salin username IG barumu itu, lalu masukkan ke form pemesanan di web ini.</li>
                        <li>Klik tombol <span className="text-white font-extrabold">"Kirim ke Instagram DM"</span>.</li>
                        <li>Kamu akan otomatis dialihkan ke chat Instagram Admin kami, langsung <span className="text-white font-extrabold">Tempel (Paste)</span> format ordernya dan kirim!</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Button */}
              <div className="pt-4 border-t border-slate-800/80 mt-4">
                <button
                  onClick={() => setShowTutorialModal(false)}
                  className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-md shadow-pink-500/10 transition-all cursor-pointer text-center"
                >
                  Aku Mengerti, Siap Buat Akun! 👍✨
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* INSTAGRAM REDIRECT & COPY-PASTE MODAL */}
      <AnimatePresence>
        {showIGModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowIGModal(false)}
              className="absolute inset-0 bg-[#020617]/95 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#0b0e1e] border-2 border-pink-500/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(236,72,153,0.25)] flex flex-col max-h-[90vh] text-center overflow-hidden"
            >
              {/* Decorative top warning light */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />
              
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-tr from-pink-500/20 to-purple-500/20 border border-pink-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(236,72,153,0.3)]">
                <Instagram className="w-8 h-8 text-pink-400" />
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-2">
                Salin & Kirim Format Order! 📋✨
              </h3>
              
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4 font-medium px-1">
                Karena Instagram tidak mendukung pengisian pesan otomatis, harap ikuti panduan gampang ini agar orderanmu cepat diproses admin!
              </p>

              {/* Instructions Steps */}
              <div className="text-left space-y-2.5 mb-5">
                <div className="flex gap-2.5 items-start p-2.5 rounded-xl bg-slate-900/60 border border-slate-850">
                  <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center text-xs font-black">1</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Klik tombol <span className="text-pink-400 font-extrabold">"Salin Format Order"</span> di bawah.
                  </p>
                </div>
                <div className="flex gap-2.5 items-start p-2.5 rounded-xl bg-slate-900/60 border border-slate-850">
                  <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center text-xs font-black">2</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Klik tombol <span className="text-purple-400 font-extrabold">"Buka DM Instagram @sientong.id"</span>.
                  </p>
                </div>
                <div className="flex gap-2.5 items-start p-2.5 rounded-xl bg-slate-900/60 border border-slate-850">
                  <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center text-xs font-black">3</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Di chat Instagram, <span className="text-white font-extrabold">Tekan & Tahan</span> di kolom pesan, lalu pilih <span className="text-sky-400 font-extrabold">TEMPEL / PASTE</span> dan langsung kirim!
                  </p>
                </div>
              </div>

              {/* Box of code / text to copy */}
              <div className="relative text-left bg-slate-950 rounded-2xl p-4 border border-slate-800/80 mb-5 overflow-hidden">
                <p className="text-[10px] uppercase font-bold text-slate-500 mb-1.5 tracking-wider flex items-center gap-1">
                  <span>Isi Format Order</span>
                  <span>(Bisa diedit/disalin manual juga)</span>
                </p>
                <textarea
                  readOnly
                  value={generatedOrderText}
                  onClick={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.select();
                  }}
                  className="w-full bg-transparent text-xs text-slate-300 font-mono h-24 whitespace-pre-wrap outline-none border-none resize-none select-all leading-relaxed focus:ring-0"
                />
                
                {/* Copy Status Overlay indicator */}
                <div className="absolute bottom-2 right-2">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all duration-300 border ${
                    isCopied 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}>
                    {isCopied ? 'Tersalin!' : 'Klik kolom untuk block semua'}
                  </span>
                </div>
              </div>

              {/* Footer action buttons */}
              <div className="space-y-2.5 mt-auto">
                <button
                  type="button"
                  onClick={handleManualCopy}
                  className={`w-full py-3 px-6 rounded-xl border font-extrabold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                    isCopied
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 animate-pulse'
                      : 'bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-400 hover:to-pink-500 border-pink-500/30 text-white shadow-md shadow-pink-500/15'
                  }`}
                >
                  {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{isCopied ? 'Format Berhasil Disalin! 👍' : '1. Salin Format Order'}</span>
                </button>

                <a
                  href="https://ig.me/m/sientong.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-purple-500/25 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer text-center"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>2. Buka DM Instagram @sientong.id</span>
                </a>

                <button
                  onClick={() => setShowIGModal(false)}
                  className="w-full py-2 px-6 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800/80 text-slate-400 hover:text-slate-300 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Kembali ke Toko
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SHOP CLOSED MODAL */}
      <AnimatePresence>
        {showShopClosedModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#020617]/95 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-[#0d0a1a] border-2 border-red-500/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(239,68,68,0.25)] flex flex-col text-center overflow-hidden"
            >
              {/* Decorative top red line */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-rose-500 to-red-600" />
              
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.25)]">
                <Clock className="w-8 h-8 text-red-400" />
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-2">
                Toko Sudah Tutup 😴🌙
              </h3>
              
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6 font-medium px-1">
                Maaf, saat ini toko kami sedang tutup. Silakan chat admin atau menunggu jam buka kembali agar orderanmu bisa diproses!
              </p>

              {/* Shop Hours Status */}
              <div className="bg-[#05030a] rounded-2xl p-4 border border-red-500/10 mb-6 text-left space-y-2.5">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span>Status Toko:</span>
                  <span className="font-extrabold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                    Tutup Sementara
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-900 pt-2.5">
                  <span>Jam Operasional:</span>
                  <span className="font-bold text-white">09:00 - 23:00 WIB</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                <a
                  href="https://ig.me/m/sientong.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-pink-500/25 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer text-center"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Silahkan Chat (Hubungi Admin)</span>
                </a>

                <button
                  onClick={() => setShowShopClosedModal(false)}
                  className="w-full py-2.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800/80 text-slate-400 hover:text-slate-300 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Tutup & Lihat-Lihat Saja
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
