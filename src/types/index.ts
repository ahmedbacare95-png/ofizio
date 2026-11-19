import type { Timestamp } from 'firebase/firestore';
export interface User { uid: string; email: string; fullName: string; phone?: string; whatsapp?: string; country: "ES"; city: string; professionId: string; accountStatus: "active" | "suspended"; createdAt: Timestamp; }
export interface PublicProfile { uid: string; username: string; displayName: string; bio: string; professionId: string; city: string; profileImage: string; whatsappPublic: boolean; whatsapp?: string; isDiscoverable: boolean; membershipStatus: "free" | "professional"; professionalSlug?: string; }
export interface Project { id: string; ownerId: string; title: string; description: string; professionId: string; images: string[]; location?: string; status: "published" | "pending" | "hidden"; createdAt: Timestamp; }
export type SubscriptionStatus = "active" | "past_due" | "canceling" | "canceled" | "expired";
export interface Subscription { userId: string; planId: "professional_yearly"; provider: "stripe"; stripeCustomerId: string; stripeSubscriptionId: string; status: SubscriptionStatus; currentPeriodStart: Timestamp; currentPeriodEnd: Timestamp; cancelAtPeriodEnd: boolean; autoRenew: boolean; }
export interface ReferralCode { ownerId: string; code: string; discountPercent: 20; isActive: boolean; createdAt: Timestamp; }
export type ReferralStatus = "registered" | "paid_pending" | "qualified" | "rejected";
export interface Referral { id: string; referrerId: string; referredUserId: string; referralCode: string; discountAmount: 1.0; paidAmount: 4.0; status: ReferralStatus; createdAt: Timestamp; }
export type RewardType = "earned" | "redeemed" | "reversed";
export type RewardStatus = "pending" | "available";
export interface RewardLedger { id: string; userId: string; referralId: string; points: number; valueEUR: number; type: RewardType; status: RewardStatus; createdAt: Timestamp; }
export interface PayoutRequest { id: string; userId: string; points: number; amountEUR: number; method: "bank_transfer"; status: "pending" | "approved" | "paid" | "rejected"; createdAt: Timestamp; processedAt?: Timestamp; }
export interface PaymentEvent { eventId: string; type: string; processed: boolean; processedAt?: Timestamp; }
export interface Profession { id: string; nameEs: string; nameEn?: string; icon?: string; category: string; }
