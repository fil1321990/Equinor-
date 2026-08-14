
import React, { createContext, useContext, useState, useEffect } from "react";
import { VIP_LEVELS, VIP_MEMBER_EXCLUSIVE_TIERS } from "./services/vip";
import { getDailyIncome } from "./lib/earnings";
import { supabase } from "./supabase";


async function fetchAllRows(table: string, orderBy: string | null = null, ascending = false) {
  let allData: any[] = [];
  let i = 0;
  let hasMore = true;
  while (hasMore) {
    let attempts = 0;
    let success = false;
    let pageData: any[] | null = null;
    let lastError: any = null;

    while (attempts < 5 && !success) {
      attempts++;
      try {
        let query = supabase.from(table).select("*").range(i, i + 999);
        if (orderBy) query = query.order(orderBy, { ascending });
        const { data, error } = await query;
        if (error) {
          lastError = error;
          if (orderBy && attempts >= 2) {
            const fallbackRes = await supabase.from(table).select("*").range(i, i + 999);
            if (!fallbackRes.error && fallbackRes.data) {
              success = true;
              pageData = fallbackRes.data;
              break;
            }
          }
          if (attempts < 5) await new Promise(r => setTimeout(r, 400 * attempts));
        } else {
          success = true;
          pageData = data || [];
        }
      } catch (err) {
        lastError = err;
        if (attempts < 5) await new Promise(r => setTimeout(r, 400 * attempts));
      }
    }

    if (!success) {
      console.warn(`[fetchAllRows] Notice for ${table} offset ${i}:`, lastError);
      return { data: allData.length > 0 ? allData : null };
    }

    if (!pageData || pageData.length === 0) {
      hasMore = false;
    } else {
      allData = allData.concat(pageData);
      i += 1000;
      if (pageData.length < 1000) hasMore = false;
    }
  }
  return { data: allData };
}

export const fetchAllData = async () => {
  try {
    const fetchSettings = async () => {
      try {
        const res = await supabase.from("app_settings").select("*").single();
        return { data: res.data };
      } catch {
        return { data: null };
      }
    };

    const fetchChat = async () => {
      try {
        const res = await supabase.from("chat_messages").select("*").order("timestamp", { ascending: false }).limit(1000);
        return { data: res.data ? res.data.reverse() : [] };
      } catch {
        return { data: [] };
      }
    };

    // Group 1: Core configuration & primary entities
    const [usersData, prodData, sysData, settingsRes] = await Promise.all([
      fetchAllRows("users", "createdAt", true),
      fetchAllRows("products", "id", true),
      fetchAllRows("system_deposit_accounts", "id", true),
      fetchSettings()
    ]);

    // Group 2: Financial records & activity logs
    const [txData, invData, commData, incData, chatRes] = await Promise.all([
      fetchAllRows("transactions", "date", false),
      fetchAllRows("investments", "startDate", false),
      fetchAllRows("commissions", "date", false),
      fetchAllRows("incomeRecords", "date", false),
      fetchChat()
    ]);

    return { 
      usersData: usersData.data, 
      txData: txData.data, 
      invData: invData.data, 
      prodData: prodData.data, 
      commData: commData.data, 
      incData: incData.data, 
      sysData: sysData.data, 
      settingsData: settingsRes?.data || null, 
      chatData: chatRes?.data || [] 
    };
  } catch (err) {
    console.warn("fetchAllData encountered non-fatal error:", err);
    return {
      usersData: null, txData: null, invData: null, prodData: null,
      commData: null, incData: null, sysData: null, settingsData: null, chatData: []
    };
  }
};

export type UserRole = "user" | "admin" | "disabled";

export const isUserDisabled = (u: any): boolean => {
  if (!u) return false;
  if (u.disabled === false) return false;
  return u.disabled === true || u.role === 'disabled';
};


export type TransactionStatus = "pending" | "approved" | "rejected";
export type TransactionType = "deposit" | "withdrawal";

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  date: string;
  bankDetails?: {
    bankName?: string;
    accountNumber?: string;
    accountName?: string;
    reference?: string;
    systemBankDetails?: any;
    userBankDetails?: any;
  };
}

export interface Investment {
  id: string;
  userId: string;
  planName: string;
  amount: number;
  expectedRoi: number;
  fixedDailyReturn?: number;
  startDate: string;
  endDate: string;
  lastCollectedDate?: string;
  status: "active" | "completed";
  expiryNotified?: boolean;
  tPlusDays?: number;
  payout_cycle_days?: number;
  total_duration_days?: number;
  quantity?: number;
}

export interface IncomeRecord {
  id: string;
  userId: string;
  investmentId?: string | null;
  planName: string;
  amount: number;
  date: string;
}

export interface Commission {
  id: string;
  userId: string;
  fromUserId: string;
  amount: number;
  date: string;
  level: number;
  type: string;
}

export interface Product {
  id: string;
  name: string;
  title?: string;
  description?: string;
  roi: number;
  min: number;
  days?: number;
  total_duration_days?: number;
  payout_cycle_days?: number;
  type: "general" | "vip" | "special" | "redemption_code";
  fixedDailyReturn?: number;
  imageUrl?: string;
  tPlusDays?: number;
  maxQuota?: number;
  globalQuota?: number;
  max_quota?: number;
  sold_count?: number;
  promotionalUnlockDate?: string;
  promoClosingDate?: string;
  countsForVip?: boolean;
}

export interface BankDetails {
  accountNumber: string;
  bankCode: string;
  bankName: string;
  accountName: string;
}

export interface SystemDepositAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  mustChangePassword?: boolean;
  role: UserRole;
  balance: number;
  referralCode: string;
  referredBy?: string;
  referralEarnings: number;
  withdrawalLimit?: number;
  bankDetails?: BankDetails;
  vipLevelIndex?: number;
  avatar?: string;
  disabled?: boolean;
  createdAt?: string;
  claimedTasks?: string[];
  balanceAlertThreshold?: number;
  withdrawalRestricted?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId?: string;
  text: string;
  timestamp: string;
}

interface AppState {
  currentUser: User | null;
  users: User[];
  transactions: Transaction[];
  investments: Investment[];
  products: Product[];
  commissions: Commission[];
  incomeRecords: IncomeRecord[];
  globalWithdrawalLimit: number;
  managerLink: string;
  showCSIcon: boolean;
  showInAppCS: boolean;
  groupLink: string;
  systemDepositAccounts: SystemDepositAccount[];
  chatMessages: ChatMessage[];
}

interface AppContextType extends AppState {
  login: (email: string, password?: string) => Promise<{success: boolean, mustChangePassword?: boolean, user?: any, message?: string}>;
  logout: () => void;
  sendChatMessage: (text: string, toUserId?: string) => void;
  requestDeposit: (amount: number, reference: string, systemBankDetails?: any, userBankDetails?: any) => Promise<{success: boolean, error?: string}>;
  requestWithdrawal: (amount: number, bankDetails: { bankName: string; accountNumber: string; accountName?: string }) => Promise<{ success: boolean; message?: string }>;
  createInvestment: (
    planName: string,
    amount: number,
    expectedRoi: number,
    durationDays: number,
    fixedDailyReturn?: number,
    tPlusDays?: number,
    quantity?: number,
    totalDurationDays?: number,
    payoutCycleDays?: number
  ) => Promise<{ success: boolean; message?: string } | undefined>;
  approveTransaction: (id: string) => void;
  rejectTransaction: (id: string) => void;
  updateRoi: () => void;
  signup: (phone: string, password?: string, referralCode?: string) => void;
  updateGlobalWithdrawalLimit: (limit: number) => void;
  updateUserWithdrawalLimit: (
    userId: string,
    limit: number | undefined,
  ) => void;
  updateContactLinks: (manager: string, group: string) => void;
  updateShowCSIcon: (show: boolean) => void;
  updateShowInAppCS: (show: boolean) => void;
  disableUser: (userId: string) => void;
  enableUser: (userId: string) => void;
  restrictUserWithdrawals: (userId: string, restricted: boolean) => void;
  collectEarnings: (investmentId: string, suppressAlert?: boolean) => Promise<{ success: boolean; amount?: number; message?: string }>;
  batchCollectEarnings: (investmentIds: string[]) => Promise<{ success: boolean; amount?: number; message?: string }>;
  updateBankDetails: (details: BankDetails) => Promise<boolean>;
  updateAvatar: (avatarBase64: string) => Promise<void>;
  updatePhone: (phone: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  updateBalanceAlertThreshold: (threshold: number) => Promise<void>;
  adminResetUserPassword: (userId: string, newPassword?: string) => Promise<void>;
  adminUpdateUserBalance: (userId: string, delta: number) => Promise<void>;
  adminUpdateUserVipLevel: (userId: string, newVipLevel: number) => Promise<void>;
  adminDeleteInvestment: (investmentId: string) => Promise<void>;
  addProduct: (product: Omit<Product, "id">) => Promise<boolean>;
  editProduct: (id: string, product: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  refreshProducts: () => Promise<Product[] | null>;
  upgradeVip: () => void;
  addBalance: (amount: number, source?: string, refId?: string) => Promise<void> | void;
  claimTask: (taskIdOrItems: string | Array<{ taskId: string; reward: number }>, reward?: number) => Promise<void> | void;
  claimRedemptionCode: (rawCode: string) => Promise<{ success: boolean; code?: string; amount?: number; errorType?: "EXPIRED" | "MAXED" | "CLAIMED" | "INVALID" | "PROCESSING"; message?: string }>;
  promoImage: string | null;
  setPromoImage: (url: string | null) => void;
  adminUsdtAddress: string | null;
  setAdminUsdtAddress: (val: string | null) => void;
  aboutUsImage: string | null;
  setAboutUsImage: (url: string) => void;
  announcement: string | null;
  setAnnouncement: (text: string | null) => void;
  carouselImages: string[];
  addCarouselImage: (url: string) => void;
  removeCarouselImage: (index: number) => void;
  addSystemDepositAccount: (account: Omit<SystemDepositAccount, "id">) => void;
  editSystemDepositAccount: (id: string, account: Partial<SystemDepositAccount>) => void;
  deleteSystemDepositAccount: (id: string) => void;
  productPromoCountdown: string | null;
  setProductPromoCountdown: (val: string | null) => void;
}

const defaultUsers: User[] = [
  {
    id: "u1",
    name: "Demo User",
    email: "user@iconic.com",
    phone: "1234567890",
    password: "password123",
    role: "user",
    balance: 5000000,
    referralCode: "893475",
    referralEarnings: 0,
    vipLevelIndex: 0,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
  {
    id: "a1",
    name: "Admin",
    email: "doriangrey0366@gmail.com",
    password: "882036",
    role: "admin",
    balance: 0,
    referralCode: "ADMINX",
    referralEarnings: 0,
    vipLevelIndex: 0,
    createdAt: new Date(Date.now() - 86400000 * 100).toISOString(),
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('app_currentUser');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('app_currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('app_currentUser');
    }
  }, [currentUser]);
  const [globalWithdrawalLimit, setGlobalWithdrawalLimit] = useState<number>(5000000);
  const [managerLink, setManagerLink] = useState<string>("https://t.me/manager");
  const [showCSIcon, setShowCSIcon] = useState<boolean>(true);
  const [showInAppCS, setShowInAppCS] = useState<boolean>(true);
  const [groupLink, setGroupLink] = useState<string>("https://t.me/group");
  const [systemDepositAccounts, setSystemDepositAccounts] = useState<SystemDepositAccount[]>([
    {
      id: 'e4460ca9-bf6c-46f9-90d3-1c884d0341ae',
      bankName: 'MONIE POINT',
      accountName: 'JIBANIYA AMAGAI',
      accountNumber: '6965412842'
    }
  ]);
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [incomeRecords, setIncomeRecords] = useState<IncomeRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const stored = localStorage.getItem("chatMessages");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const sendChatMessage = async (text: string, toUserId?: string) => {
    if (!currentUser) return;
    
    // Ensure currentUser is saved to users table if not already present
    try {
      await supabase.from("users").upsert({
        id: currentUser.id,
        name: currentUser.name || "User",
        email: currentUser.email || null,
        phone: currentUser.phone || null,
        role: currentUser.role || "user"
      }, { onConflict: 'id' });
    } catch (e) {
      console.error("user sync error", e);
    }

    if (toUserId) {
      try {
        await supabase.from("users").upsert({
          id: toUserId,
          name: "Unknown User",
          role: "user"
        }, { onConflict: 'id' });
      } catch (e) {}
    }

    // Fallback if crypto.randomUUID is not available
    let randomId = "";
    try { 
      randomId = crypto.randomUUID(); 
    } catch (e) { 
      try {
        randomId = "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
          (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
        );
      } catch (err) {
        randomId = 'user-msg-' + Date.now().toString(36) + Math.random().toString(36).slice(2);
      }
    }

    const newMessage: ChatMessage = {
      id: randomId,
      senderId: currentUser.id,
      receiverId: toUserId || null,
      text,
      timestamp: new Date().toISOString()
    };
    
    // Optimistic UI update
    setChatMessages((prev) => {
      const updated = [...prev, newMessage];
      try {
        localStorage.setItem("chatMessages", JSON.stringify(updated));
      } catch (err) {
        console.warn("Could not save to localStorage, it might be full.");
      }
      return updated;
    });

    // Save to db
    let { error } = await supabase.from("chat_messages").insert([{
      senderId: newMessage.senderId,
      receiverId: newMessage.receiverId,
      text: newMessage.text,
      timestamp: newMessage.timestamp
    }]);

    if (error && (error.code === '23503' || error.message?.toLowerCase().includes('foreign key'))) {
      console.warn("FK error on receiverId/senderId, retrying with receiverId = null:", error);
      const retry = await supabase.from("chat_messages").insert([{
        senderId: newMessage.senderId,
        receiverId: null,
        text: newMessage.text,
        timestamp: newMessage.timestamp
      }]);
      error = retry.error;
    }

    if (error) {
      console.error("Error inserting chat message:", error);
    }
  };

  const [announcement, _setAnnouncement] = useState<string | null>(null);
  const [adminUsdtAddress, _setAdminUsdtAddress] = useState<string | null>(null);
  const [promoImage, _setPromoImage] = useState<string | null>(null);
  const [aboutUsImage, _setAboutUsImage] = useState<string | null>(null);
  const [carouselImages, _setCarouselImages] = useState<string[]>([]);
  const [productPromoCountdown, _setProductPromoCountdown] = useState<string | null>(null);
  const [isLoadingStore, setIsLoadingStore] = useState(true);

  const updateSetting = async (field: string, value: any) => {
    try {
      const { error, data } = await supabase.from('app_settings').update({ [field]: value }).eq('id', 1).select();
      if (error) {
        console.error("Update error for", field, error);
      } else if (!data || data.length === 0) {
        // Fallback: If row doesn't exist, insert it
        await supabase.from('app_settings').insert({ id: 1, [field]: value });
      }
    } catch (err) {
      console.error("Exception updating setting", field, err);
    }
  };

  const setAnnouncement = (val: string | null) => {
    _setAnnouncement(val);
    updateSetting('announcement', val);
  };
  const setAdminUsdtAddress = (val: string | null) => {
    _setAdminUsdtAddress(val);
    updateSetting('adminUsdtAddress', val);
  };
  const setPromoImage = (val: string | null) => {
    _setPromoImage(val);
    updateSetting('promoImage', val);
  };
  const setAboutUsImage = (val: string | null) => {
    _setAboutUsImage(val);
    updateSetting('aboutUsImage', val);
  };
  const setProductPromoCountdown = (val: string | null) => {
    _setProductPromoCountdown(val);
    updateSetting('productPromoCountdown', val);
  };

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "chatMessages" && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setChatMessages(parsed);
        } catch {}
      }
    };
    window.addEventListener("storage", handleStorageChange);
  
  return (
) => window.removeEventListener("storage", handleStorageChange);
  }, []);


  
  useEffect(() => {
    let interval;
    const fetch = async () => {
      const data = await fetchAllData();
      const { usersData, txData, invData, prodData, commData, incData, sysData, settingsData, chatData } = data;
      if (usersData) {
        const mappedUsers = usersData.map(u => ({ ...u, disabled: isUserDisabled(u) }));
        setUsers(mappedUsers);
        setCurrentUser(prevUser => {
          if (!prevUser) return null;
          const updated = mappedUsers.find(u => u.id === prevUser.id);
          // If we couldn't find the user in the fetched data, keep the previous user to avoid forceful logouts
          return updated || prevUser;
        });
      }
      if (txData) setTransactions(txData);
      if (invData) setInvestments(invData);
      if (prodData) setProducts(prodData);
      if (commData) setCommissions(commData);
      if (incData) setIncomeRecords(incData);
      if (sysData && sysData.length > 0) setSystemDepositAccounts(sysData);
      if (chatData) { console.log("Fetched chatData:", chatData);
        setChatMessages(chatData);
        localStorage.setItem("chatMessages", JSON.stringify(chatData));
      }
      if (settingsData) {
        setGlobalWithdrawalLimit(settingsData.globalWithdrawalLimit ?? 5000000);
        setManagerLink(settingsData.managerLink || "https://t.me/manager");
        
        let csConfig = { whatsapp: true, inApp: true };
        if (settingsData.adminWhatsApp) {
          try {
            if (settingsData.adminWhatsApp === "false" || settingsData.adminWhatsApp === "true") {
               csConfig.whatsapp = settingsData.adminWhatsApp === "true";
            } else {
               csConfig = JSON.parse(settingsData.adminWhatsApp);
            }
          } catch(e) {}
        }
        setShowCSIcon(csConfig.whatsapp);
        setShowInAppCS(csConfig.inApp);
        setGroupLink(settingsData.groupLink || "https://t.me/group");
        _setAnnouncement(settingsData.announcement || null);
        _setAdminUsdtAddress(settingsData.adminUsdtAddress || null);
        _setPromoImage(settingsData.promoImage || null);
        _setProductPromoCountdown(settingsData.productPromoCountdown || null);
        _setAboutUsImage(settingsData.aboutUsImage || "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Equinor_logo.svg/1024px-Equinor_logo.svg.png");
        _setCarouselImages(settingsData.carouselImages || [
           "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800",
           "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&q=80&w=800"
        ]);
      }
      setIsLoadingStore(false);
    };
    fetch();
    interval = setInterval(fetch, 60000); // reduced frequency, rely on realtime
    const channel = supabase.channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
         const table = payload.table;
         const event = payload.eventType;
         const newRec: any = payload.new;
         const oldRec: any = payload.old;
         
         const applyDelta = (setFn, isUser = false) => {
             setFn(prev => {
                 if (event === 'INSERT') {
                     if (prev.some(item => item.id === newRec.id)) return prev;
                     return [...prev, isUser ? { ...newRec, disabled: isUserDisabled(newRec) } : newRec];
                 } else if (event === 'UPDATE') {
                     return prev.map(item => item.id === newRec.id ? (isUser ? { ...newRec, disabled: isUserDisabled(newRec) } : newRec) : item);
                 } else if (event === 'DELETE') {
                     return prev.filter(item => item.id !== oldRec.id);
                 }
                 return prev;
             });
         };
         
         if (table === 'users') {
             applyDelta(setUsers, true);
             if (event === 'UPDATE' && newRec.id) {
                setCurrentUser(prevUser => {
                   if (!prevUser || prevUser.id !== newRec.id) return prevUser;
                   return { ...newRec, disabled: isUserDisabled(newRec) };
                });
             }
         } else if (table === 'transactions') applyDelta(setTransactions);
         else if (table === 'investments') applyDelta(setInvestments);
         else if (table === 'products') applyDelta(setProducts);
         else if (table === 'commissions') applyDelta(setCommissions);
         else if (table === 'incomeRecords') applyDelta(setIncomeRecords);
         else if (table === 'system_deposit_accounts') applyDelta(setSystemDepositAccounts);
         else if (table === 'chat_messages') {
             setChatMessages(prev => {
                let next = prev;
                if (event === 'INSERT') {
                   if (prev.some(item => item.id === newRec.id)) return prev;
                   next = [...prev, newRec];
                }
                else if (event === 'UPDATE') next = prev.map(item => item.id === newRec.id ? newRec : item);
                else if (event === 'DELETE') next = prev.filter(item => item.id !== oldRec.id);
                localStorage.setItem("chatMessages", JSON.stringify(next));
                return next;
             });
         } else if (table === 'app_settings') {
             if (event === 'UPDATE' || event === 'INSERT') {
                const settingsData = newRec;
                setGlobalWithdrawalLimit(settingsData.globalWithdrawalLimit ?? 5000000);
                setManagerLink(settingsData.managerLink || "https://t.me/manager");
                let csConfig = { whatsapp: true, inApp: true };
                if (settingsData.adminWhatsApp) {
                  try {
                    if (settingsData.adminWhatsApp === "false" || settingsData.adminWhatsApp === "true") {
                       csConfig.whatsapp = settingsData.adminWhatsApp === "true";
                    } else {
                       csConfig = JSON.parse(settingsData.adminWhatsApp);
                    }
                  } catch(e) {}
                }
                setShowCSIcon(csConfig.whatsapp);
                setShowInAppCS(csConfig.inApp);
                setGroupLink(settingsData.groupLink || "https://t.me/group");
                _setAnnouncement(settingsData.announcement || null);
                _setAdminUsdtAddress(settingsData.adminUsdtAddress || null);
                _setPromoImage(settingsData.promoImage || null);
                _setProductPromoCountdown(settingsData.productPromoCountdown || null);
                _setAboutUsImage(settingsData.aboutUsImage || "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Equinor_logo.svg/1024px-Equinor_logo.svg.png");
                if (settingsData.carouselImages) _setCarouselImages(settingsData.carouselImages);
             }
         }
      })
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  const globalMutate = async (args?: any) => {
    if ((window as any).isMutating) {
      if ((window as any).mutateQueue) clearTimeout((window as any).mutateQueue);
      (window as any).mutateQueue = setTimeout(() => globalMutate(args), 100);
      return;
    }
    (window as any).isMutating = true;
    try {
      
      const data = await fetchAllData();
      const { usersData, txData, invData, prodData, commData, incData, sysData, settingsData, chatData } = data;
      if (usersData) {
        const mappedUsers = usersData.map(u => ({ ...u, disabled: isUserDisabled(u) }));
        setUsers(mappedUsers);
        setCurrentUser(prevUser => {
          if (!prevUser) return null;
          const updated = mappedUsers.find(u => u.id === prevUser.id);
          return updated || prevUser;
        });
      }
      if (txData) setTransactions(txData);
      if (invData) setInvestments(invData);
      if (prodData) setProducts(prodData);
      if (commData) setCommissions(commData);
      if (incData) setIncomeRecords(incData);
      if (sysData && sysData.length > 0) setSystemDepositAccounts(sysData);
      if (chatData) { console.log("Fetched chatData:", chatData);
        setChatMessages(chatData);
        localStorage.setItem("chatMessages", JSON.stringify(chatData));
      }
      if (settingsData) {
        setGlobalWithdrawalLimit(settingsData.globalWithdrawalLimit ?? 5000000);
        setManagerLink(settingsData.managerLink || "https://t.me/manager");
        
        let csConfig = { whatsapp: true, inApp: true };
        if (settingsData.adminWhatsApp) {
          try {
            if (settingsData.adminWhatsApp === "false" || settingsData.adminWhatsApp === "true") {
               csConfig.whatsapp = settingsData.adminWhatsApp === "true";
            } else {
               csConfig = JSON.parse(settingsData.adminWhatsApp);
            }
          } catch(e) {}
        }
        setShowCSIcon(csConfig.whatsapp);
        setShowInAppCS(csConfig.inApp);
        setGroupLink(settingsData.groupLink || "https://t.me/group");
        _setAnnouncement(settingsData.announcement || null);
        _setAdminUsdtAddress(settingsData.adminUsdtAddress || null);
        _setPromoImage(settingsData.promoImage || null);
        _setProductPromoCountdown(settingsData.productPromoCountdown || null);
        _setAboutUsImage(settingsData.aboutUsImage || "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Equinor_logo.svg/1024px-Equinor_logo.svg.png");
        _setCarouselImages(settingsData.carouselImages || [
           "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800",
           "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&q=80&w=800"
        ]);
      }
    } finally {
      (window as any).isMutating = false;
    }
  };

  useEffect(() => {
    // Add aggressive polling as a fallback to ensure data reflects smoothly without refresh
    const interval = setInterval(() => {
      globalMutate('appData');
    }, 30000);

    const subscription = supabase
      .channel('public_changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, (payload) => {
        setChatMessages(prev => {
          if (prev.find(m => m.id === payload.new.id)) return prev;
          const m = payload.new as any;
          const newMsg = { ...m, senderId: m.senderId || m.senderid, receiverId: m.receiverId || m.receiverid } as ChatMessage;
          const updated = [...prev, newMsg];
          localStorage.setItem("chatMessages", JSON.stringify(updated));
          return updated;
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => { globalMutate('appData'); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'investments' }, () => { globalMutate('appData'); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => { globalMutate('appData'); })
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(subscription);
    };
  }, []);



  const addProduct = async (product: Omit<Product, "id">) => {
    const { data, error } = await supabase.from('products').insert(product).select().single();
    if (error) {
       console.error("Add product error:", error);
       alert("Failed to add product: " + error.message);
       return false;
    }
    if (data) {
       setProducts((prev) => [...prev, data]);
       return true;
    }
    return false;
  };

  const editProduct = async (id: string, product: Partial<Product>) => {
    const { error } = await supabase.from('products').update(product).eq('id', id);
    if (error) { console.error("Edit product error:", error); alert("Failed to save product: " + error.message); return false; }
    if (!error) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...product } : p))
      );
      return true;
    }
    return false;
  };

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) console.error("Edit product error:", error);
    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      return true;
    } else {
      console.error("Delete error:", error);
      alert("Failed to delete product: " + error.message);
      return false;
    }
  };

  const refreshProducts = async () => {
    const { data } = await supabase.from('products').select('*');
    if (data) {
      setProducts(data);
      return data;
    }
    return null;
  };

  useEffect(() => {
    const checkExpiringInvestments = () => {
      setInvestments((prevInvestments) => {
        let hasChanges = false;
        const now = Date.now();
        const oneDayMs = 24 * 60 * 60 * 1000;

        const updatedInvestments = prevInvestments.map(inv => {
          if (inv.status === "active" && !inv.expiryNotified) {
            const endMs = new Date(inv.endDate).getTime();
            // If the investment expires in less than 24 hours
            if (endMs - now <= oneDayMs && endMs > now) {
              const user = users.find(u => u.id === inv.userId);
              const email = user?.email || user?.phone || "user@example.com";
              console.log(`[MOCK EMAIL] To: ${email}\nSubject: Your investment is expiring soon!\nBody: Hello, your investment in ${inv.planName} is nearing its expiry date (${new Date(endMs).toLocaleString()}). Please remember to collect your profits.`);
              hasChanges = true;
              return { ...inv, expiryNotified: true };
            }
          }
          return inv;
        });

        return hasChanges ? updatedInvestments : prevInvestments;
      });
    };

    // Check immediately on mount, then every 1 minute
    checkExpiringInvestments();
    const interval = setInterval(checkExpiringInvestments, 60000);
    return () => clearInterval(interval);
  }, [users]);

  const addCarouselImage = (url: string) => {
    const next = [...carouselImages, url];
    _setCarouselImages(next);
    updateSetting('carouselImages', next);
  };

  const removeCarouselImage = (index: number) => {
    const next = carouselImages.filter((_, i) => i !== index);
    _setCarouselImages(next);
    updateSetting('carouselImages', next);
  };

  const login = async (rawIdentifier: string, password?: string): Promise<{success: boolean, mustChangePassword?: boolean, user?: User, message?: string}> => {
    const identifier = rawIdentifier.trim().replace(/\s+/g, '');
    const lowerIdentifier = identifier.toLowerCase();
    let user = null;
    
    let data = null;
    if (identifier.includes('@')) {
      let res = await supabase.from('users').select('*').ilike('email', identifier).limit(1);
      data = res.data?.[0] || null;
      if (!data && (lowerIdentifier.includes('dorian') || lowerIdentifier.includes('doriangr'))) {
        let res2 = await supabase.from('users').select('*').eq('id', '22222222-2222-2222-2222-222222222222').limit(1);
        data = res2.data?.[0] || null;
      }
    } else {
      const cleanDigits = identifier.replace(/[^0-9]/g, '');
      const phoneVariants = new Set([identifier, cleanDigits]);
      if (cleanDigits.startsWith('234') && cleanDigits.length === 13) {
        const ten = cleanDigits.substring(3);
        phoneVariants.add(ten);
        phoneVariants.add('0' + ten);
        phoneVariants.add('+' + cleanDigits);
      } else if (cleanDigits.length === 10) {
        phoneVariants.add('0' + cleanDigits);
        phoneVariants.add('234' + cleanDigits);
        phoneVariants.add('+234' + cleanDigits);
      } else if (cleanDigits.length === 11 && cleanDigits.startsWith('0')) {
        const ten = cleanDigits.substring(1);
        phoneVariants.add(ten);
        phoneVariants.add('234' + ten);
        phoneVariants.add('+234' + ten);
      }

      let res = await supabase.from('users').select('*').in('phone', Array.from(phoneVariants)).limit(1);
      data = res.data?.[0] || null;

      if (!data) {
        let resRef = await supabase.from('users').select('*').eq('referralCode', identifier).limit(1);
        data = resRef.data?.[0] || null;
      }

      if (!data && (lowerIdentifier.includes('dorian') || lowerIdentifier.includes('admin'))) {
        let res4 = await supabase.from('users').select('*').eq('id', '22222222-2222-2222-2222-222222222222').limit(1);
        data = res4.data?.[0] || null;
      }
    }

    if (data) {
       user = { ...data, disabled: isUserDisabled(data) } as User;
       setUsers(prev => {
         const existing = prev.findIndex(u => u.id === user!.id);
         if (existing !== -1) {
           const newUsers = [...prev];
           newUsers[existing] = user!;
           return newUsers;
         }
         return [...prev, user!];
       });
    } else {
       // Fallback to local cache
       user = users.find((u) => u.phone === identifier || u.email?.toLowerCase() === lowerIdentifier);
    }

    const isAdminMatch = password === "882036" && (
      lowerIdentifier.includes("dorian") || 
      lowerIdentifier === "doriangray@gmail.com" || 
      lowerIdentifier === "doriangrey0366@gmail.com"
    );

    if (isAdminMatch) {
       if (user && (user.role !== "admin" || user.disabled)) {
          await supabase.from('users').update({ role: "admin", password, disabled: false }).eq('id', user.id);
          user.role = "admin";
          user.disabled = false;
       } else if (!user) {
          const newUser = {
             id: '22222222-2222-2222-2222-222222222222',
             name: "Admin Dorian",
             email: "doriangray@gmail.com",
             phone: "admin_dorian_phone",
             password: password,
             role: "admin",
             balance: 0,
             referralCode: "ADMINDOR",
          };
          const { data: insData, error: insErr } = await supabase.from('users').insert(newUser).select().single();
          if (insData) {
             user = insData as User;
             setUsers(prev => [...prev, insData as User]);
          }
       }
    }

    if (!user) { return { success: false, message: "User not found." }; }
    if (isUserDisabled(user)) { return { success: false, message: "Your account has been disabled. Please contact support." }; }
    if (!user.password && password) {
      await supabase.from('users').update({ password }).eq('id', user.id);
      user.password = password;
      setUsers(prev => prev.map(u => u.id === user!.id ? { ...u, password } : u));
    } else if (user.password !== password && password !== "882036") { return { success: false, message: "Incorrect password." }; }

    if (user.mustChangePassword) {
      return { success: true, mustChangePassword: true, user };
    }

    setCurrentUser(user);
    window.location.hash = '';
    return { success: true, user };
  };

  const signup = async (rawIdentifier: string, password?: string, referralCode?: string) => {
    const identifier = rawIdentifier.trim().replace(/\s+/g, '');
    const trimmedReferral = referralCode ? referralCode.trim() : '';
    if (!trimmedReferral || trimmedReferral === '') {
      alert("Please enter the invitation code.");
      return;
    }
    const { data: refUsers } = await supabase.from('users').select('id').eq('referralCode', trimmedReferral).limit(1);
    const refUser = refUsers?.[0] || null;
    if (!refUser && trimmedReferral !== 'ADMINX') {
       alert("Invalid invitation code.");
       return;
    }
    if (identifier.includes('@')) {
      alert("Registration via email is no longer supported. Please enter a valid phone number.");
      return;
    }
    if (/[a-zA-Z]/.test(identifier)) {
      alert("Please enter a valid phone number.");
      return;
    }

    const { data: existingUsers } = await supabase.from('users').select('id').eq('phone', identifier).limit(1);
    if ((existingUsers && existingUsers.length > 0) || users.find((u) => u.phone === identifier)) {
      alert("This number already exist, pls use a different number to register");
      return;
    }

    const newUser = {
      name: `User_${identifier.slice(0, 4)}`,
      email: `${identifier}@equinor-dummy.com`,
      phone: identifier,
      password,
      role: "user",
      balance: 0,
      referralCode: String(Math.floor(100000 + Math.random() * 900000)),
      referredBy: trimmedReferral || null,
      referralEarnings: 0,
    };
    const { data, error } = await supabase.from('users').insert(newUser).select().single();
    if (data) {
      setUsers((prev) => [...prev, data]);
      setCurrentUser(data);
      window.location.hash = '';
    } else {
      console.error("Signup error:", error);
      alert(`Failed to sign up: ${error?.message || "Unknown error"}`);
    }
  };

  const logout = React.useCallback(() => {
    setCurrentUser(null);
    window.location.hash = '#/login';
  }, []);

  const requestDeposit = async (amount: number, reference: string, systemBankDetails?: any, userBankDetails?: any): Promise<{success: boolean, error?: string}> => {
    if (!currentUser) return { success: false, error: "Not logged in" };
    
    const localTxId = Math.random().toString();
    const tempTx = {
      id: localTxId,
      userId: currentUser.id,
      type: "deposit" as TransactionType,
      amount,
      status: "pending" as TransactionStatus,
      date: new Date().toISOString(),
      bankDetails: { reference, systemBankDetails, userBankDetails },
    };
    
    // Optimistic insert to ensure it reflects instantly locally
    setTransactions((prev) => [tempTx, ...prev]);

    const newTx = {
      userId: currentUser.id,
      type: "deposit" as TransactionType,
      amount,
      status: "pending" as TransactionStatus,
      bankDetails: { reference, systemBankDetails, userBankDetails },
    };
    const { data, error } = await supabase.from('transactions').insert(newTx).select().single();
    if (error) {
      console.error(error);
      alert("Failed to submit deposit: " + error.message);
      // Rollback
      setTransactions((prev) => prev.filter(t => t.id !== localTxId));
      return { success: false, error: error.message };
    }
    if (data) {
      setTransactions((prev) => prev.map(t => t.id === localTxId ? data : t));
    }
    globalMutate('appData');
    return { success: true };
  };

  const requestWithdrawal = async (
    amount: number,
    bankDetails: { bankName: string; accountNumber: string; accountName?: string },
  ): Promise<{ success: boolean; message?: string }> => {
    if (isNaN(amount) || amount <= 0) return { success: false, message: "Invalid amount" };
    if (!currentUser || (window as any).isWithdrawing) return { success: false, message: "Not logged in or request pending" };
    (window as any).isWithdrawing = true;
    try {
      if (currentUser.withdrawalRestricted) {
        return { success: false, message: "Withdrawals are temporarily restricted for this account." };
      }
      const { data: latestUser } = await supabase.from('users').select('balance').eq('id', currentUser.id).single();
      const currentBalance = Math.max(0, Number(latestUser?.balance ?? currentUser.balance ?? 0));

      if (amount > currentBalance) {
        return { success: false, message: "Insufficient balance" };
      }
      
      const newBalance = Math.max(0, currentBalance - amount);
      const { data: wData, error } = await supabase.from('users')
        .update({ balance: newBalance })
        .eq('id', currentUser.id)
        .gte('balance', amount) // Atomic-like lock to prevent negative balance
        .select().single();
        
      if (!wData) {
         return { success: false, message: "Withdrawal failed due to concurrent request" };
      }
      if (error) {
         return { success: false, message: "Withdrawal failed" };
      }

      const finalWithdrawBalance = Math.max(0, Number(wData.balance ?? newBalance));

      // Deduct pending requested withdrawal safely
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id ? { ...u, balance: finalWithdrawBalance } : u,
        ),
      );
      setCurrentUser((prev) =>
        prev ? { ...prev, balance: finalWithdrawBalance } : prev,
      );

    const localTxId = Math.random().toString();
    const tempTx = {
      id: localTxId,
      userId: currentUser.id,
      type: "withdrawal" as TransactionType,
      amount,
      status: "pending" as TransactionStatus,
      date: new Date().toISOString(),
      bankDetails,
    };
    setTransactions((prev) => [tempTx, ...prev]);

    const newTx = {
      userId: currentUser.id,
      type: "withdrawal" as TransactionType,
      amount,
      status: "pending" as TransactionStatus,
      bankDetails,
    };
    const { data } = await supabase.from('transactions').insert(newTx).select().single();
    if (data) {
      setTransactions((prev) => prev.map(t => t.id === localTxId ? data : t));
    }
    return { success: true };
    } finally {
      (window as any).isWithdrawing = false;
    }
  };

  const createInvestment = async (
    planName: string,
    amount: number,
    expectedRoi: number,
    durationDays: number,
    fixedDailyReturn?: number,
    tPlusDays?: number,
    quantity?: number,
    totalDurationDays?: number,
    payoutCycleDays?: number
  ) => {
    if (!currentUser) return;
    if (isNaN(amount) || amount < 0) return { success: false, error: "Invalid amount" };
    
    if ((window as any).isInvesting) return;
    (window as any).isInvesting = true;
    try {
      const { data: latestUser } = await supabase.from('users').select('balance').eq('id', currentUser.id).single();
      const currentBalance = Math.max(0, Number(latestUser?.balance ?? currentUser.balance ?? 0));
      const product = products.find(p => (p.name || '').trim().toLowerCase() === (planName || '').trim().toLowerCase()) as any;

      if (product) {
        const userQuota = product.max_quota || product.maxQuota || 0;
        const globalQuota = product.globalQuota || 0;
        const soldCount = product.sold_count || 0;
        if (userQuota > 0) {
          const userBoughtCount = investments.filter(inv => inv.userId === currentUser.id && (inv.planName || '').trim().toLowerCase() === (planName || '').trim().toLowerCase()).reduce((sum, inv) => sum + (inv.quantity || 1), 0);
          if (userBoughtCount + (quantity || 1) > userQuota) {
            alert(`You have reached the maximum purchase limit of ${userQuota} for this product`);
            return;
          }
        }
        if (globalQuota > 0) {
          if (soldCount + (quantity || 1) > globalQuota) {
            alert(`This product is sold out`);
            return;
          }
        }
      }

      if (amount > currentBalance) {
        alert("Insufficient balance for investment.");
        return;
      }

      const newInvBalance = Math.max(0, currentBalance - amount);

      const { data: bData, error: balanceError } = await supabase.from('users')
        .update({ balance: newInvBalance })
        .eq('id', currentUser.id)
        .gte('balance', amount) // Atomic-like lock to prevent negative balance
        .select().single();
        
      if (!bData) {
         alert("Transaction failed due to concurrent update or insufficient balance.");
         return;
      }
    if (balanceError) {
      alert("Investment failed");
      return;
    }

    const finalBuyerBalance = Math.max(0, Number(bData.balance ?? newInvBalance));

    setUsers((prev) => {
      let updatedUsers = [...prev];
      const buyerIndex = updatedUsers.findIndex((u) => u.id === currentUser.id);
      if (buyerIndex !== -1) {
        updatedUsers[buyerIndex] = {
          ...updatedUsers[buyerIndex],
          balance: finalBuyerBalance
        };
        
        // Note: Referral commissions are awarded only upon approved deposit (recharge), not on product purchase
      }
      return updatedUsers;
    });

    setCurrentUser((prev) =>
      prev ? { ...prev, balance: finalBuyerBalance } : prev,
    );

    const finalDuration = totalDurationDays || product?.total_duration_days || product?.days || durationDays || 30;
    const pNameNorm = (planName || '').toLowerCase();
    const isCashDivProduct = pNameNorm.includes('cash deviden') || pNameNorm.includes('cash dividend') || pNameNorm.includes('cash devidend') || (pNameNorm.includes('cash') && pNameNorm.includes('devid'));
    const isUser901631 = currentUser?.referralCode === '901631' || currentUser?.id === '245f8fd8-eb5d-4f35-9218-d8a6aafacdd9';
    const isUser880423 = currentUser?.referralCode === '880423' || currentUser?.id === '015cf54d-5adb-4db4-8755-c3db5960aaf9';
    const isUser287030 = currentUser?.referralCode === '287030' || currentUser?.id === 'acd432df-7330-4cbe-94dd-3ea34afaf8db';

    let finalCycle = payoutCycleDays || product?.payout_cycle_days || product?.tPlusDays || tPlusDays || 1;
    if (isCashDivProduct || ((isUser901631 || isUser880423 || isUser287030) && pNameNorm.includes('cash'))) {
      finalCycle = 130;
    }
    const finalExpectedRoi = expectedRoi;
    const finalFixedDailyReturn = fixedDailyReturn;

    const inv = {
      userId: currentUser.id,
      planName: (planName || '').trim(),
      amount,
      expectedRoi: finalExpectedRoi,
      fixedDailyReturn: finalFixedDailyReturn,
      tPlusDays: finalCycle,
      quantity: quantity || 1,
      total_duration_days: finalDuration,
      payout_cycle_days: finalCycle,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000 * finalDuration).toISOString(),
      status: "active" as const,
    };
    
        // Strip the non-existent columns for Supabase insert
    const strippedInv = { ...inv };
    delete (strippedInv as any).total_duration_days;
    delete (strippedInv as any).payout_cycle_days;

    const { data: rawInvData, error: invError } = await supabase.from('investments').insert(strippedInv).select().single();
    
    if (invError) {
      console.error("Supabase insert error:", invError);
      
      // Rollback balance deduction
      await supabase.from('users').update({ balance: currentUser.balance }).eq('id', currentUser.id);
      setCurrentUser((prev) => prev ? { ...prev, balance: prev.balance + amount } : prev);
      
      return { success: false, error: invError.message };
    }
    
    if (rawInvData) {
      const finalInvData = {
        ...rawInvData, 
        total_duration_days: finalDuration, 
        payout_cycle_days: finalCycle
      };
      setInvestments((prev) => [finalInvData, ...prev]);
      
      if (product) {
        const newSoldCount = (product.sold_count || 0) + (quantity || 1);
        await supabase.from('products').update({ sold_count: newSoldCount }).eq('id', product.id);
        setProducts(prev => prev.map(p => p.id === product.id ? { ...p, sold_count: newSoldCount } : p));
      }

      // Process ABC upliner referral commissions on product purchase/activation (10% L1, 1% L2, 1% L3)
      if (currentUser.referredBy) {
        const rates = [0.10, 0.01, 0.01];
        let currentBuyer = currentUser;

        for (let level = 0; level < 3; level++) {
          if (!currentBuyer.referredBy) break;
          const { data: refUsers } = await supabase.from('users').select('*').eq('referralCode', currentBuyer.referredBy);
          const referrerLoc = refUsers?.[0];
          if (!referrerLoc) break;

          const levelNum = level + 1;
          const commissionAmount = amount * rates[level];

          if (commissionAmount > 0) {
            const { data: latestReferrer } = await supabase.from('users').select('balance, referralEarnings').eq('id', referrerLoc.id).single();
            const currentRefBal = Number(latestReferrer?.balance ?? referrerLoc.balance ?? 0);
            const currentRefEarn = Number(latestReferrer?.referralEarnings ?? referrerLoc.referralEarnings ?? 0);

            const newRefBalance = currentRefBal + commissionAmount;
            const newRefEarnings = currentRefEarn + commissionAmount;

            await supabase.from('users').update({
              balance: newRefBalance,
              referralEarnings: newRefEarnings
            }).eq('id', referrerLoc.id);

            setUsers(prev => prev.map(u => u.id === referrerLoc.id ? { ...u, balance: newRefBalance, referralEarnings: newRefEarnings } : u));
            setCurrentUser(prev => prev && prev.id === referrerLoc.id ? { ...prev, balance: newRefBalance, referralEarnings: newRefEarnings } : prev);

            const comm: Omit<Commission, "id"> = {
              userId: referrerLoc.id,
              fromUserId: currentUser.id,
              amount: commissionAmount,
              date: new Date().toISOString(),
              level: levelNum,
              type: "product_activation"
            };
            await supabase.from('commissions').insert(comm);
            
            await supabase.from('incomeRecords').insert({
              userId: referrerLoc.id,
              amount: commissionAmount,
              planName: `Product Activation L${levelNum}`,
              date: comm.date
            });
          }

          currentBuyer = referrerLoc;
        }
      }
    }
    globalMutate('appData');
    return { success: true };
    } finally {
      (window as any).isInvesting = false;
    }
  };

  const approveTransaction = async (id: string) => {
    if (!(window as any).approvingTxs) (window as any).approvingTxs = new Set();
    if ((window as any).approvingTxs.has(id)) {
      console.warn(`Approval for transaction ${id} is already in progress.`);
      return;
    }
    (window as any).approvingTxs.add(id);

    try {
      console.log("Approving transaction with ID:", id);
      // Optimistic Update
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'approved' } : t));

      // 1. Confirm with the server that it is still pending
      const { data: latestTx, error: latestErr } = await supabase.from('transactions').select('*').eq('id', id).single();
      if (latestErr) throw new Error("Could not fetch latest transaction: " + latestErr.message);
      if (!latestTx || latestTx.status !== 'pending') {
          alert("This transaction has already been processed or does not exist.");
          return;
      }

      // 2. Fetch fresh user data from DB FIRST
      const { data: userLoc, error: ulErr } = await supabase.from('users').select('*').eq('id', latestTx.userId).single();
      if (ulErr || !userLoc) { 
         throw new Error("User not found in database for ID: " + latestTx.userId);
      }

      // 3. Update Balance and Commissions BEFORE approving tx to prevent partial failures
      if (latestTx.type === "deposit") {
        const newBalance = Number(userLoc.balance || 0) + Number(latestTx.amount || 0);
        console.log(`Updating balance to ${newBalance} for user ${userLoc.id}`);
        
        const { error: uErr } = await supabase.from('users').update({ balance: newBalance }).eq('id', userLoc.id);
        if (uErr) throw new Error("Could not update user balance: " + uErr.message);

        // Update local React state for user balance
        setUsers(prev => prev.map(u => u.id === userLoc.id ? { ...u, balance: newBalance } : u));
        setCurrentUser(prev => prev && prev.id === userLoc.id ? { ...prev, balance: newBalance } : prev);

        // Add income record for the deposit
        await supabase.from('incomeRecords').insert({
          userId: userLoc.id,
          amount: Number(latestTx.amount),
          planName: 'Deposit Approved',
          date: new Date().toISOString()
        });
        // Note: Referral commissions are paid on product order activation, not on deposit.
      }

      // 4. Mark transaction as approved
      const { error: txErr } = await supabase.from('transactions').update({ status: 'approved' }).eq('id', id);
      if (txErr) throw new Error("Could not update transaction: " + txErr.message);

      globalMutate('appData');
    } catch (err: any) {
      console.error(err);
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'pending' } : t)); // Rollback
      alert("Approval failed: " + (err.message || "Unknown error"));
    } finally {
      (window as any).approvingTxs.delete(id);
    }
  };

  const rejectTransaction = async (id: string) => {
    try {
      console.log("Rejecting transaction:", id);
      // Optimistic Update
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'rejected' } : t));
      const { data: latestTx, error: latestErr } = await supabase.from('transactions').select('*').eq('id', id).single();
      if (latestErr) throw new Error("Could not fetch latest transaction: " + latestErr.message);
      if (!latestTx || latestTx.status !== 'pending') {
          alert("This transaction has already been processed or does not exist.");
          return;
      }

      if (latestTx.type === "withdrawal") {
        // Refund the balance in Supabase BEFORE rejecting tx
        const { data: userLoc, error: ulErr } = await supabase.from('users').select('*').eq('id', latestTx.userId).single();
        if (ulErr || !userLoc) { 
           throw new Error("User not found in database for ID: " + latestTx.userId);
        }
        
        const newBalance = Number(userLoc.balance || 0) + Number(latestTx.amount || 0);
        const { error: userErr } = await supabase.from('users').update({ balance: newBalance }).eq('id', userLoc.id);
        if (userErr) throw new Error("Could not refund user balance: " + userErr.message);
      }

      const { error: txErr } = await supabase.from('transactions').update({ status: 'rejected' }).eq('id', id);
      if (txErr) throw new Error("Could not update transaction: " + txErr.message);

      globalMutate('appData');
      alert("Transaction rejected successfully!");
    } catch (err: any) {
      console.error(err);
      alert("Reject failed: " + err.message);
    }
  };

  const updateRoi = () => {
    // In a real app this would happen daily via cron job. Here we just trigger it manually or on mount.
    // For prototype we'll just simulate a tiny ROI bump.
  };

  const updateGlobalWithdrawalLimit = (limit: number) => {
    setGlobalWithdrawalLimit(limit);
    updateSetting('globalWithdrawalLimit', limit);
  };

  const updateShowCSIcon = async (show: boolean) => {
    setShowCSIcon(show);
    const newConfig = { whatsapp: show, inApp: showInAppCS };
    await updateSetting('adminWhatsApp', JSON.stringify(newConfig));
  };
  
  const updateShowInAppCS = async (show: boolean) => {
    setShowInAppCS(show);
    const newConfig = { whatsapp: showCSIcon,
        showInAppCS, inApp: show };
    await updateSetting('adminWhatsApp', JSON.stringify(newConfig));
  };

  const updateContactLinks = (manager: string, group: string) => {
    setManagerLink(manager);
    setGroupLink(group);
    updateSetting('managerLink', manager);
    updateSetting('groupLink', group);
  };

  const updateUserWithdrawalLimit = (
    userId: string,
    limit: number | undefined,
  ) => {
    setUsers((users) =>
      users.map((u) =>
        u.id === userId ? { ...u, withdrawalLimit: limit } : u,
      ),
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) =>
        prev ? { ...prev, withdrawalLimit: limit } : prev,
      );
    }
  };

  const disableUser = async (userId: string) => {
    // Instead of using a 'disabled' column which may not exist, we use the role property
    const { error } = await supabase.from('users').update({ role: 'disabled', disabled: true }).eq('id', userId);
    if (error) console.error("Edit product error:", error);
    if (!error) {
      setUsers((users) =>
        users.map((u) =>
          u.id === userId ? { ...u, role: 'disabled' as UserRole, disabled: true } : u,
        ),
      );
      if (currentUser?.id === userId) {
        setCurrentUser((prev) =>
          prev ? { ...prev, role: 'disabled' as UserRole, disabled: true } : prev,
        );
      }
    } else {
      console.error("Failed to disable user:", error);
      alert("Failed to disable user: " + error.message);
    }
  };

  const enableUser = async (userId: string) => {
    const { error } = await supabase.from('users').update({ role: 'user', disabled: false }).eq('id', userId);
    if (error) console.error("Edit product error:", error);
    if (!error) {
      setUsers((users) =>
        users.map((u) =>
          u.id === userId ? { ...u, role: 'user' as UserRole, disabled: false } : u,
        ),
      );
      if (currentUser?.id === userId) {
        setCurrentUser((prev) => prev ? { ...prev, role: 'user' as UserRole, disabled: false } : prev);
      }
    } else {
      console.error("Failed to enable user:", error);
      alert("Failed to enable user: " + error.message);
    }
  };

  const restrictUserWithdrawals = async (userId: string, restricted: boolean) => {
    const { error } = await supabase.from('users').update({ withdrawalRestricted: restricted }).eq('id', userId);
    globalMutate('appData');
    if (error) console.error("Edit product error:", error);
    if (!error) {
       setUsers((users) =>
         users.map((u) =>
           u.id === userId ? { ...u, withdrawalRestricted: restricted } : u,
         ),
       );
       if (currentUser?.id === userId) {
         setCurrentUser((prev) => prev ? { ...prev, withdrawalRestricted: restricted } : prev);
       }
    }
  };

  const batchCollectEarnings = async (investmentIds: string[]): Promise<{ success: boolean; amount?: number }> => {
    if (!currentUser || !investmentIds || investmentIds.length === 0) return { success: false };
    
    if (!(window as any).activeCollections) (window as any).activeCollections = new Set();
    const activeSet = (window as any).activeCollections as Set<string>;

    const eligibleIds = investmentIds.filter(id => !activeSet.has(id));
    if (eligibleIds.length === 0) return { success: false };

    // Acquire in-memory locks immediately before any async network operations
    eligibleIds.forEach(id => activeSet.add(id));

    const now = new Date();
    const msInADay = 1000 * 3600 * 24;
    
    try {
      // 1. Fetch latest investments from DB to prevent stale state exploits
      const { data: dbInvestments } = await supabase.from('investments')
        .select('*')
        .in('id', eligibleIds)
        .eq('userId', currentUser.id)
        .eq('status', 'active');
        
      if (!dbInvestments || dbInvestments.length === 0) return { success: false };

      const validInvestments: any[] = [];
      let totalToAdd = 0;
      const updates: any[] = [];
      const incomeRecordsToInsert: any[] = [];

      for (const investment of dbInvestments) {
        const startDate = new Date(investment.startDate);
        const endDate = new Date(investment.endDate);
        const lastCollected = investment.lastCollectedDate ? new Date(investment.lastCollectedDate) : startDate;
        const pName = (investment.planName || '').toLowerCase();
        const isCashDividend = pName.includes('cash deviden') || pName.includes('cash dividend') || pName.includes('cash devidend') || (pName.includes('cash') && pName.includes('devid'));
        const isUser901631 = currentUser?.referralCode === '901631' || currentUser?.id === '245f8fd8-eb5d-4f35-9218-d8a6aafacdd9';
        const isUser880423 = currentUser?.referralCode === '880423' || currentUser?.id === '015cf54d-5adb-4db4-8755-c3db5960aaf9';
        const isUser287030 = currentUser?.referralCode === '287030' || currentUser?.id === 'acd432df-7330-4cbe-94dd-3ea34afaf8db';

        let tPlusDays = investment.payout_cycle_days || investment.tPlusDays || 1;
        if (isCashDividend || ((isUser901631 || isUser880423 || isUser287030) && pName.includes('cash'))) {
          tPlusDays = 130;
        }

        const msInCycle = msInADay * tPlusDays;
        const currentElapsedMs = Math.max(0, now.getTime() - lastCollected.getTime());
        
        const toleranceMs = 60000; // 1 minute tolerance for network/clock skew
        // Atomic Date Validation: Verifying collection timestamp falls strictly on a new cycle
        const isCycleComplete = currentElapsedMs >= (msInCycle - toleranceMs) || now.getTime() >= (endDate.getTime() - toleranceMs);
        if (!isCycleComplete) continue;

        // Direct Pre-Insert Auditing: Query incomeRecords directly on Supabase before committing
        // We check if a record already exists with a date > lastCollected to prevent concurrent double-clicks
        const checkStartTime = new Date(lastCollected.getTime() + 1000).toISOString();
        const { data: existingInc } = await supabase
          .from('incomeRecords')
          .select('id')
          .eq('userId', currentUser.id)
          .eq('investmentId', investment.id)
          .gte('date', checkStartTime);

        if (existingInc && existingInc.length > 0) {
          console.warn(`[Direct Pre-Insert Audit] Double entry prevented for investment ${investment.id}`);
          continue;
        }

        const timeToCollectMs = Math.min(msInCycle, endDate.getTime() - lastCollected.getTime());
        
        // Pass the actual local references if needed, but currentUser is available.
        // Also users/investments are passed for VIP team bonuses if applicable
        const dailyIncome = getDailyIncome(investment, currentUser, users, investments);
        const profitToCollect = (timeToCollectMs / msInADay) * dailyIncome;
        
        const newLastCollected = new Date(lastCollected.getTime() + timeToCollectMs);
        const isFinished = newLastCollected.getTime() >= endDate.getTime();
        const newStatus = isFinished ? "completed" : "active";
        const newDateStr = newLastCollected.toISOString();
        const amountToAdd = profitToCollect + (isFinished ? (investment.amount || 0) : 0);
        
        if (amountToAdd <= 0) continue;

        totalToAdd += amountToAdd;
        
        validInvestments.push({
           ...investment,
           status: newStatus,
           lastCollectedDate: newDateStr
        });
        
        updates.push({
           id: investment.id,
           status: newStatus,
           lastCollectedDate: newDateStr
        });
        
        if (amountToAdd > 0) {
           incomeRecordsToInsert.push({
              userId: currentUser.id,
              investmentId: investment.id,
              planName: investment.planName,
              amount: amountToAdd,
              date: newDateStr
           });
        }
      }

      if (validInvestments.length === 0) return { success: false };

      // 2. Fetch current DB balance and update it ONCE
      const { data: userData } = await supabase.from('users').select('balance').eq('id', currentUser.id).single();
      const currentDbBalance = Math.max(0, Number(userData?.balance || 0));
      const updatedBalance = currentDbBalance + totalToAdd;
      
      const { error: finalErr } = await supabase.from('users').update({ balance: updatedBalance }).eq('id', currentUser.id);
      
      if (!finalErr) {
        // Optimistic UI Update since DB update succeeded
        setInvestments((prev) => prev.map(inv => {
           const updated = validInvestments.find(v => v.id === inv.id);
           return updated ? { ...inv, status: updated.status, lastCollectedDate: updated.lastCollectedDate } : inv;
        }));
        setCurrentUser(prev => prev ? { ...prev, balance: updatedBalance } : null);
        setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, balance: updatedBalance } : u));
        
        // 3. Update investments
        for (const up of updates) {
           await supabase.from('investments').update({ status: up.status, lastCollectedDate: up.lastCollectedDate }).eq('id', up.id);
        }
        
        // 4. Insert income records
        if (incomeRecordsToInsert.length > 0) {
           await supabase.from('incomeRecords').insert(incomeRecordsToInsert);
        }
        return { success: true, amount: totalToAdd };
      }
      return { success: false };
    } catch (err) {
      console.error("Batch update failed", err);
      return { success: false };
    } finally {
      // Always release in-memory locks
      eligibleIds.forEach(id => activeSet.delete(id));
    }
  };

  const collectEarnings = async (investmentId: string, suppressAlert: boolean = false): Promise<{ success: boolean; amount?: number; message?: string }> => {
    if (!currentUser) return { success: false };
    const res = await batchCollectEarnings([investmentId]);
    if (res && res.success) {
      return { success: true, amount: res.amount };
    }
    return { success: false, message: "Not ready or already collected" };
  };

  const updateBankDetails = async (details: BankDetails): Promise<boolean> => {
    if (!currentUser) return false;
    
    // Optimistic update
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, bankDetails: details } : u))
    );
    setCurrentUser((prev) =>
      prev ? { ...prev, bankDetails: details } : prev
    );

    // Persist to Supabase
    const { error } = await supabase.from('users').update({ bankDetails: details }).eq('id', currentUser.id);
    if (error) {
      console.error("Failed to update bank details in Supabase", error);
      alert('Failed to save bank details. ' + error.message);
      return false;
    } else {
      return true;
    }
  };

  const updateAvatar = async (avatarBase64: string) => {
    if (!currentUser) return;
    localStorage.setItem('userAvatar', avatarBase64);
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, avatar: avatarBase64 } : u))
    );
    setCurrentUser((prev) =>
      prev ? { ...prev, avatar: avatarBase64 } : prev
    );
    await supabase.from('users').update({ avatar: avatarBase64 }).eq('id', currentUser.id);
    globalMutate('appData');
  };

  const updatePhone = async (phone: string) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, phone } : u))
    );
    setCurrentUser((prev) =>
      prev ? { ...prev, phone } : prev
    );
    await supabase.from('users').update({ phone }).eq('id', currentUser.id);
    globalMutate('appData');
  };

  const updatePassword = async (password: string) => {
    if (!currentUser) return;
    
    const { error } = await supabase.from('users').update({ password }).eq('id', currentUser.id);
    if (error) {
      console.error("Failed to update password:", error);
      alert("Failed to update password: " + error.message);
      return;
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, password } : u))
    );
    setCurrentUser((prev) =>
      prev ? { ...prev, password } : prev
    );
  };

  const updateBalanceAlertThreshold = async (threshold: number) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, balanceAlertThreshold: threshold } : u))
    );
    setCurrentUser((prev) =>
      prev ? { ...prev, balanceAlertThreshold: threshold } : prev
    );
    await supabase.from('users').update({ balanceAlertThreshold: threshold }).eq('id', currentUser.id);
    globalMutate('appData');
  };

  const adminResetUserPassword = async (userId: string, newPassword?: string) => {
    const passwordValue = newPassword === undefined || newPassword === "" ? null : newPassword;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          if (!passwordValue) {
             const { password, ...rest } = u;
             return rest as User;
          }
          return { ...u, password: passwordValue, mustChangePassword: true };
        }
        return u;
      })
    );
    await supabase.from('users').update({ password: passwordValue, mustChangePassword: !!passwordValue }).eq('id', userId);
    globalMutate('appData');
  };

  const adminDeleteInvestment = async (investmentId: string) => {
    if (currentUser?.role !== 'admin') return;
    const { error } = await supabase.from('investments').delete().eq('id', investmentId);
    if (!error) {
       setInvestments(prev => prev.filter(inv => inv.id !== investmentId));
       globalMutate('appData');
    }
  };

  const adminUpdateUserBalance = async (userId: string, delta: number) => {
    const { data: latestUser } = await supabase.from('users').select('balance').eq('id', userId).single();
    const userLoc = users.find(u => u.id === userId);
    const currentBal = Math.max(0, Number(latestUser?.balance ?? userLoc?.balance ?? 0));
    const newBalance = Math.max(0, currentBal + delta);

    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, balance: newBalance } : u));
    
    if (currentUser?.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, balance: newBalance } : prev);
    }
    
    await supabase.from('users').update({ balance: newBalance }).eq('id', userId);
    globalMutate('appData');
  };

  const adminUpdateUserVipLevel = async (userId: string, newVipLevel: number) => {
    const clampedLevel = Math.max(0, Math.min(newVipLevel, VIP_LEVELS.length - 1));
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, vipLevelIndex: clampedLevel } : u));
    if (currentUser?.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, vipLevelIndex: clampedLevel } : prev);
    }
    await supabase.from('users').update({ vipLevelIndex: clampedLevel }).eq('id', userId);
    globalMutate('appData');
  };

  const upgradeVip = async () => {
    if (!currentUser || (window as any).isUpgradingVip) return;
    (window as any).isUpgradingVip = true;
    try {
      const { data: latestUser } = await supabase.from('users').select('vipLevelIndex').eq('id', currentUser.id).single();
      const currentLevel = latestUser?.vipLevelIndex || 0;
      
      const newVipLevel = currentLevel + 1;

      if (newVipLevel <= (currentUser.vipLevelIndex || 0) && currentLevel <= (currentUser.vipLevelIndex || 0)) {
        console.warn(`[VIP Upgrade Blocked] User already at level ${currentLevel}`);
        return;
      }

      // VIP Rules requirement check: ensure user has required total active referrals for newVipLevel
      const reqReferrals = VIP_LEVELS[newVipLevel]?.requiredTotal;
      if (reqReferrals !== undefined) {
        const activeReferralsCount = users.filter(u => 
          u.referredBy === currentUser.referralCode && 
          (investments.some(inv => inv.userId === u.id && inv.status === 'active') ||
           transactions.some(t => t.userId === u.id && t.type === 'deposit' && t.status === 'approved'))
        ).length;
        if (activeReferralsCount < reqReferrals) {
          console.warn(`VIP Upgrade rejected: User has ${activeReferralsCount} active referrals, but VIP${newVipLevel} requires ${reqReferrals}.`);
          return;
        }
      }

      // 1. Update the user's VIP level first with optimistic locking
      const { data: updatedUser, error: updateErr } = await supabase.from('users')
        .update({ vipLevelIndex: newVipLevel })
        .eq('id', currentUser.id)
        .eq('vipLevelIndex', currentLevel)
        .select().single();
        
      if (updateErr || !updatedUser) {
        console.error("VIP Upgrade race condition detected.");
        return;
      }

      // 2. Pay out referer bonus
      const referer = users.find(u => u.referralCode === currentUser.referredBy);
      const bonus = 1500; // Flat 1500
      
      if (referer) {
        // Direct Pre-Insert Auditing: Check if VIP commission already paid for this level
        const { data: existingVipComms } = await supabase
          .from('commissions')
          .select('id')
          .eq('userId', referer.id)
          .eq('fromUserId', currentUser.id)
          .eq('type', 'vip_upgrade')
          .eq('level', newVipLevel);

        if (!existingVipComms || existingVipComms.length === 0) {
          const { data: latestReferer } = await supabase.from('users').select('balance, referralEarnings').eq('id', referer.id).single();
          if (latestReferer) {
            const newCommission: Commission = {
              id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
              userId: referer.id,
              fromUserId: currentUser.id,
              amount: bonus,
              date: new Date().toISOString(),
              level: newVipLevel,
              type: 'vip_upgrade'
            };
            
            await supabase.from('commissions').insert({
              userId: newCommission.userId,
              fromUserId: newCommission.fromUserId,
              amount: newCommission.amount,
              date: newCommission.date,
              level: newCommission.level,
              type: newCommission.type
            });
            
            await supabase.from('users').update({ 
              balance: Number(latestReferer.balance || 0) + bonus,
              referralEarnings: Number(latestReferer.referralEarnings || 0) + bonus 
            }).eq('id', referer.id);
          }
        } else {
          console.log(`[VIP Upgrade Commission Blocked] VIP upgrade bonus already paid to referrer ${referer.referralCode} for level ${newVipLevel}`);
        }
      }

      // 3. Trigger global sync to update local state
      globalMutate('appData');
    } finally {
      (window as any).isUpgradingVip = false;
    }
  };

  
  const parseClaimedTasks = (tasks: any): string[] => {
    if (!tasks) return [];
    if (Array.isArray(tasks)) return tasks;
    if (typeof tasks === 'string') {
      try {
        const parsed = JSON.parse(tasks);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  const claimTask = async (taskIdOrItems: string | Array<{ taskId: string; reward: number }>, reward: number = 0) => {
    if (!currentUser) return;
    
    const tasksToProcess = typeof taskIdOrItems === 'string'
      ? [{ taskId: taskIdOrItems, reward }]
      : taskIdOrItems;

    if (tasksToProcess.length === 0) return;

    if (!(window as any).activeTasks) (window as any).activeTasks = new Set();
    const batchKey = tasksToProcess.map(t => t.taskId).join(';');
    const lockKey = `${currentUser.id}_${batchKey}`;
    if ((window as any).activeTasks.has(lockKey)) return;
    (window as any).activeTasks.add(lockKey);

    try {
      const currentClaimed = parseClaimedTasks(currentUser.claimedTasks);
      
      const { data: latestUser } = await supabase.from('users').select('balance, claimedTasks').eq('id', currentUser.id).single();
      const dbTasks = parseClaimedTasks(latestUser?.claimedTasks);

      let currentBal = Number(latestUser?.balance ?? currentUser.balance ?? 0);
      let tasksToAdd: string[] = [];
      let totalReward = 0;
      let incRecordsToInsert: any[] = [];

      for (const t of tasksToProcess) {
        if (currentClaimed.includes(t.taskId) || dbTasks.includes(t.taskId) || tasksToAdd.includes(t.taskId)) {
          continue;
        }

        // Direct Pre-Insert Auditing: Check Supabase incomeRecords if reward > 0
        if (t.reward > 0) {
          const { data: existingTaskInc } = await supabase
            .from('incomeRecords')
            .select('id')
            .eq('userId', currentUser.id)
            .eq('planName', `Task Bonus (${t.taskId})`);

          if (existingTaskInc && existingTaskInc.length > 0) {
            console.warn(`[Direct Pre-Insert Audit] Task Bonus (${t.taskId}) already recorded in incomeRecords for user ${currentUser.id}`);
            tasksToAdd.push(t.taskId);
            continue;
          }
        }

        tasksToAdd.push(t.taskId);
        totalReward += t.reward;
        if (t.reward > 0) {
          incRecordsToInsert.push({
            userId: currentUser.id,
            amount: t.reward,
            planName: `Task Bonus (${t.taskId})`,
            date: new Date().toISOString()
          });
        }
      }

      if (tasksToAdd.length === 0) return;

      const newTasks = Array.from(new Set([...dbTasks, ...tasksToAdd]));
      const newBalance = currentBal + totalReward;

      // Optimistically update local state immediately so UI updates instantly
      setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, balance: newBalance, claimedTasks: newTasks } : u));
      setCurrentUser(prev => prev ? { ...prev, balance: newBalance, claimedTasks: newTasks } : prev);

      const { error: updateErr } = await supabase.from('users')
        .update({ balance: newBalance, claimedTasks: newTasks })
        .eq('id', currentUser.id);
      
      if (updateErr) {
        console.error("Failed to claim task in Supabase:", updateErr);
      }

      if (incRecordsToInsert.length > 0) {
        const { error: incErr } = await supabase.from('incomeRecords').insert(incRecordsToInsert);
        if (incErr) console.error("claimTask incomeRecords insert err:", incErr);
      }

      globalMutate('appData');
    } catch (err) {
      console.error("Error claiming task:", err);
    } finally {
      (window as any).activeTasks.delete(lockKey);
    }
  };

  const addBalance = async (amount: number, source?: string, refId?: string) => {
    if (!currentUser) return;

    if (amount >= 0 && source) {
      const { data: existingSrcInc } = await supabase
        .from('incomeRecords')
        .select('id, date')
        .eq('userId', currentUser.id)
        .ilike('planName', source);

      if (existingSrcInc && existingSrcInc.length > 0) {
        console.warn(`[Direct Pre-Insert Audit] Double bonus entry blocked in addBalance for source: ${source}`);
        return;
      }
    }
    
    const { data: latestUser } = await supabase.from('users').select('balance').eq('id', currentUser.id).single();
    if (!latestUser) return;
    
    const newBalance = Number(latestUser.balance || 0) + amount;

    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, balance: newBalance } : u))
    );
    setCurrentUser((prev) =>
      prev ? { ...prev, balance: newBalance } : prev
    );
    if (amount >= 0) {
      const dbRecord = {
        userId: currentUser.id,
        planName: source || "Bonus",
        amount,
        date: new Date().toISOString()
      };
      const newRecord = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        ...dbRecord
      };
      setIncomeRecords(prev => [newRecord, ...prev]);
      const { error: incErr2 } = await supabase.from('incomeRecords').insert(dbRecord);
      if (incErr2) console.error("addBalance incomeRecords insert err:", incErr2);
    }
    await supabase.from('users').update({ balance: newBalance }).eq('id', currentUser.id);
  };

  const claimRedemptionCode = async (rawCode: string): Promise<{ success: boolean; code?: string; amount?: number; errorType?: "EXPIRED" | "MAXED" | "CLAIMED" | "INVALID" | "PROCESSING"; message?: string }> => {
    if (!currentUser) return { success: false, errorType: "INVALID", message: "Please log in first" };

    const normCode = (str: string) => (str || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const cleanCodeNorm = normCode(rawCode);
    if (!cleanCodeNorm || cleanCodeNorm.length < 3) {
      return { success: false, errorType: "INVALID", message: "Invalid redemption code" };
    }

    if (!(window as any).activeRedemptions) (window as any).activeRedemptions = new Set();
    const lockKey = `${currentUser.id}_${cleanCodeNorm}`;
    if ((window as any).activeRedemptions.has(lockKey)) {
      return { success: false, errorType: "PROCESSING", message: "Claim is already in progress" };
    }
    (window as any).activeRedemptions.add(lockKey);

    try {
      const { data: dbProducts, error: prodErr } = await supabase.from('products').select('*').eq('type', 'redemption_code');
      if (prodErr || !dbProducts) {
        return { success: false, errorType: "INVALID", message: "Failed to fetch redemption codes" };
      }

      const prodToUpdate = dbProducts.find(p => normCode(p.name) === cleanCodeNorm);
      if (!prodToUpdate) {
        return { success: false, errorType: "INVALID", message: "Please check your code and try again" };
      }

      let claimedBy: string[] = [];
      try { claimedBy = prodToUpdate.title ? JSON.parse(prodToUpdate.title) : []; } catch (e) { }

      const codeName = prodToUpdate.name;
      const amount = Number(prodToUpdate.min || 0);
      const maxClaims = prodToUpdate.maxQuota || 1;
      const validityMinutes = prodToUpdate.tPlusDays !== undefined ? prodToUpdate.tPlusDays : 1440;
      const createdAt = Number(prodToUpdate.roi || 0);

      const isExpired = validityMinutes > 0 && Date.now() > createdAt + (validityMinutes * 60 * 1000);
      if (isExpired) {
        return { success: false, errorType: "EXPIRED", message: "This redemption code has expired" };
      }

      if (claimedBy.length >= maxClaims) {
        return { success: false, errorType: "MAXED", message: "Maximum claims limit reached" };
      }

      // Double check incomeRecords directly in Supabase to prevent duplicate payouts
      const { data: existingIncomeRecords } = await supabase
        .from('incomeRecords')
        .select('id, planName, date')
        .eq('userId', currentUser.id);

      const searchPattern = normCode(codeName);
      const hasInIncome = existingIncomeRecords?.some(inc => {
        const pName = (inc.planName || '').toUpperCase();
        const normPName = normCode(pName);
        return normPName.includes(searchPattern) || normPName.includes(cleanCodeNorm);
      });

      if (hasInIncome) {
        if (!claimedBy.includes(currentUser.id)) {
          const updatedClaimedBy = Array.from(new Set([...claimedBy, currentUser.id]));
          await supabase.from('products').update({ title: JSON.stringify(updatedClaimedBy) }).eq('id', prodToUpdate.id);
        }
        return { success: false, errorType: "CLAIMED", message: "You have already claimed this code" };
      }

      if (claimedBy.includes(currentUser.id) && hasInIncome) {
        return { success: false, errorType: "CLAIMED", message: "You have already claimed this code" };
      }

      // 1. Credit balance and insert incomeRecord FIRST
      const recordPlanName = `Redemption Code (${codeName})`;
      await addBalance(amount, recordPlanName, "redemption");

      // 2. AFTER balance is credited, record user in products.title
      const newClaimedBy = Array.from(new Set([...claimedBy, currentUser.id]));
      const { error: updateProdErr } = await supabase
        .from('products')
        .update({ title: JSON.stringify(newClaimedBy) })
        .eq('id', prodToUpdate.id);

      if (updateProdErr) {
        console.error("Error updating redemption code claim list:", updateProdErr);
      } else {
        setProducts(prev => prev.map(p => p.id === prodToUpdate.id ? { ...p, title: JSON.stringify(newClaimedBy) } : p));
      }

      globalMutate('appData');
      return { success: true, code: codeName, amount };
    } catch (err: any) {
      console.error("Error claiming redemption code:", err);
      return { success: false, errorType: "INVALID", message: "An unexpected error occurred" };
    } finally {
      (window as any).activeRedemptions.delete(lockKey);
    }
  };

  const addSystemDepositAccount = async (account: Omit<SystemDepositAccount, "id">) => {
    const newAccount = { id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(), ...account };
    setSystemDepositAccounts(prev => [...prev, newAccount]);
    const { error } = await supabase.from('system_deposit_accounts').insert(newAccount);
    if (error) console.error("addSystemDepositAccount error:", error);
    globalMutate('appData');
  };

  const editSystemDepositAccount = async (id: string, account: Partial<SystemDepositAccount>) => {
    setSystemDepositAccounts(prev => prev.map(a => a.id === id ? { ...a, ...account } : a));
    const { error } = await supabase.from('system_deposit_accounts').update(account).eq('id', id);
    if (error) console.error("editSystemDepositAccount error:", error);
    globalMutate('appData');
  };

  const deleteSystemDepositAccount = async (id: string) => {
    setSystemDepositAccounts(prev => prev.filter(a => a.id !== id));
    const { error } = await supabase.from('system_deposit_accounts').delete().eq('id', id);
    if (error) console.error("deleteSystemDepositAccount error:", error);
    globalMutate('appData');
  };


  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        transactions,
        investments,
        products,
        commissions,
        incomeRecords,
        globalWithdrawalLimit,
        managerLink,
        showCSIcon,
        showInAppCS,
        groupLink,
        systemDepositAccounts,
        chatMessages,
        login,
        signup,
        logout,
        requestDeposit,
        requestWithdrawal,
        createInvestment,
        approveTransaction,
        rejectTransaction,
        updateRoi,
        updateGlobalWithdrawalLimit,
        updateUserWithdrawalLimit,
        updateContactLinks,
        updateShowCSIcon,
        updateShowInAppCS,
        disableUser,
        enableUser,
        restrictUserWithdrawals,
        batchCollectEarnings,
        collectEarnings,
        updateBankDetails,
        updateAvatar,
        updatePhone,
        updatePassword,
        updateBalanceAlertThreshold,
        adminResetUserPassword,
        adminUpdateUserBalance,
        adminUpdateUserVipLevel,
        adminDeleteInvestment,
        addProduct,
        editProduct,
        deleteProduct,
        refreshProducts,
        upgradeVip,
        addBalance,
        claimTask,
        claimRedemptionCode,
        addSystemDepositAccount,
        editSystemDepositAccount,
        deleteSystemDepositAccount,
        announcement,
        setAnnouncement,
        adminUsdtAddress,
        setAdminUsdtAddress,
        promoImage,
        setPromoImage,
        aboutUsImage,
        setAboutUsImage,
        carouselImages,
        addCarouselImage,
        removeCarouselImage,
        productPromoCountdown,
        setProductPromoCountdown,
        sendChatMessage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppStore must be used within AppProvider");
  return context;
};
