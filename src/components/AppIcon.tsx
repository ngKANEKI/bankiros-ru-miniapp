import {
  BadgeRussianRuble,
  Bitcoin,
  BriefcaseBusiness,
  Building2,
  CalendarRange,
  CreditCard,
  HandCoins,
  House,
  Landmark,
  Nfc,
  PiggyBank,
  Wallet,
  WalletCards,
  Zap,
  type LucideProps,
} from 'lucide-react'

const icons = {
  BadgeRussianRuble,
  Bitcoin,
  BriefcaseBusiness,
  Building2,
  CalendarRange,
  CreditCard,
  HandCoins,
  House,
  Landmark,
  Nfc,
  PiggyBank,
  Wallet,
  WalletCards,
  Zap,
}

export function AppIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? Landmark
  return <Icon aria-hidden="true" {...props} />
}
