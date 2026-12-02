"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import {
  apiRequest,
  clearStoredTokens,
  getOrCreateGuestToken,
  getStoredTokens,
  setStoredTokens,
} from "@/lib/api-client";
import {
  AuthResponse,
  Cart,
  SiteSettings,
  UserProfile,
  WishlistItem,
} from "@/types/api";

const DEFAULT_SETTINGS: SiteSettings = {
  businessName: "Samarth Enterprises",
  tagline: "Your Coffee Partner.",
  instagramHandle: "@samarthcoffee",
  primaryPhone: "+91 90829 93647",
  secondaryPhone: "+91 83569 13805",
  whatsAppNumber: "919082993647",
  email: "contact@samarthenterprises.in",
  address: "Mumbai, Navi Mumbai & Thane, Maharashtra, India",
  serviceLocations: "Mumbai, Navi Mumbai and Thane, India",
  codEnabled: true,
  taxPercentage: 18,
  defaultShippingCharge: 250,
  freeShippingThreshold: 5000,
  razorpayKeyId: "",
  razorpayConfigured: false,
};

interface AppContextType {
  user: UserProfile | null;
  authLoading: boolean;
  isAdminStaff: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: { fullName: string; email: string; phone: string; password: string; companyName?: string }) => Promise<UserProfile>;
  logout: () => void;
  refreshProfile: () => Promise<void>;

  cart: Cart | null;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => Promise<void>;
  updateCartQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  applyCoupon: (couponCode: string) => Promise<void>;

  wishlist: WishlistItem[];
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;

  settings: SiteSettings;
  refreshSettings: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<Cart | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  const isAdminStaff = Boolean(
    user?.roles?.some((r) =>
      ["SuperAdmin", "Admin", "SalesManager", "InventoryManager", "ServiceManager"].includes(r)
    )
  );

  const refreshSettings = useCallback(async () => {
    try {
      const data = await apiRequest<SiteSettings>("/api/settings", { skipAuth: true });
      if (data) setSettings(data);
    } catch {
      // Fallback to defaults if API is temporarily unreachable
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const guestToken = getOrCreateGuestToken();
      const { accessToken } = getStoredTokens();
      const qs = accessToken ? "" : `?guestToken=${encodeURIComponent(guestToken)}`;
      const data = await apiRequest<Cart>(`/api/cart${qs}`);
      setCart(data);
    } catch {
      // Ignore if backend is offline during static build
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    const { accessToken } = getStoredTokens();
    if (!accessToken) {
      setWishlist([]);
      return;
    }
    try {
      const data = await apiRequest<WishlistItem[]>("/api/wishlist");
      setWishlist(data);
    } catch {
      setWishlist([]);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const { accessToken } = getStoredTokens();
    if (!accessToken) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    try {
      const profile = await apiRequest<UserProfile>("/api/auth/profile");
      setUser(profile);
    } catch {
      clearStoredTokens();
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
    refreshProfile().then(() => {
      refreshCart();
      refreshWishlist();
    });
  }, [refreshSettings, refreshProfile, refreshCart, refreshWishlist]);

  const login = async (email: string, password: string): Promise<UserProfile> => {
    const res = await apiRequest<AuthResponse>("/api/auth/login", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    });
    setStoredTokens(res.accessToken, res.refreshToken);
    setUser(res.user);

    // Merge guest cart
    const guestToken = getOrCreateGuestToken();
    try {
      const merged = await apiRequest<Cart>("/api/cart/merge", {
        method: "POST",
        body: JSON.stringify({ guestToken }),
      });
      setCart(merged);
    } catch {
      await refreshCart();
    }
    await refreshWishlist();
    return res.user;
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    companyName?: string;
  }): Promise<UserProfile> => {
    const res = await apiRequest<AuthResponse>("/api/auth/register", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify(payload),
    });
    setStoredTokens(res.accessToken, res.refreshToken);
    setUser(res.user);
    const guestToken = getOrCreateGuestToken();
    try {
      const merged = await apiRequest<Cart>("/api/cart/merge", {
        method: "POST",
        body: JSON.stringify({ guestToken }),
      });
      setCart(merged);
    } catch {
      await refreshCart();
    }
    await refreshWishlist();
    return res.user;
  };

  const logout = () => {
    clearStoredTokens();
    setUser(null);
    setWishlist([]);
    refreshCart();
    toast.success("Signed out successfully");
  };

  const addToCart = async (productId: string, quantity = 1, openDrawer = true) => {
    const guestToken = getOrCreateGuestToken();
    const updated = await apiRequest<Cart>("/api/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity, guestToken: user ? undefined : guestToken }),
    });
    setCart(updated);
    if (openDrawer) setCartOpen(true);
    toast.success("Added to cart");
  };

  const updateCartQuantity = async (cartItemId: string, quantity: number) => {
    const guestToken = getOrCreateGuestToken();
    const updated = await apiRequest<Cart>(`/api/cart/items/${cartItemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity, guestToken: user ? undefined : guestToken }),
    });
    setCart(updated);
  };

  const removeFromCart = async (cartItemId: string) => {
    const guestToken = getOrCreateGuestToken();
    const qs = user ? "" : `?guestToken=${encodeURIComponent(guestToken)}`;
    const updated = await apiRequest<Cart>(`/api/cart/items/${cartItemId}${qs}`, {
      method: "DELETE",
    });
    setCart(updated);
    toast.success("Removed from cart");
  };

  const applyCoupon = async (couponCode: string) => {
    const guestToken = getOrCreateGuestToken();
    const updated = await apiRequest<Cart>("/api/cart/coupon", {
      method: "POST",
      body: JSON.stringify({ couponCode, guestToken: user ? undefined : guestToken }),
    });
    setCart(updated);
    toast.success(couponCode ? `Coupon ${couponCode.toUpperCase()} applied` : "Coupon removed");
  };

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      toast.info("Please sign in to save items to your wishlist");
      return;
    }
    const updated = await apiRequest<WishlistItem[]>(`/api/wishlist/toggle/${productId}`, {
      method: "POST",
    });
    setWishlist(updated);
    const exists = updated.some((w) => w.productId === productId);
    toast.success(exists ? "Saved to wishlist" : "Removed from wishlist");
  };

  const isWishlisted = (productId: string) => wishlist.some((w) => w.productId === productId);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        isAdminStaff,
        login,
        register,
        logout,
        refreshProfile,
        cart,
        cartOpen,
        setCartOpen,
        refreshCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        applyCoupon,
        wishlist,
        toggleWishlist,
        isWishlisted,
        settings,
        refreshSettings,
      }}
    >
      {children}
      <Toaster position="top-right" richColors closeButton />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}
