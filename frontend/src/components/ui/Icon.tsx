import {
  CalendarIcon,
  BeakerIcon,
  QueueListIcon,
  CurrencyRupeeIcon,
  ClockIcon,
  CheckIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  PlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  BellIcon,
  EyeIcon,
  EyeSlashIcon,
  BriefcaseIcon,
  ShieldCheckIcon,
  HeartIcon,
  UserIcon,
  CreditCardIcon,
  PhoneIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftEllipsisIcon,
  PrinterIcon,
  StarIcon,
  BuildingOfficeIcon,
  HomeModernIcon,
  HomeIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  WrenchScrewdriverIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import type { ComponentType, SVGProps } from 'react';

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

const iconMap: Record<string, HeroIcon> = {
  home: HomeIcon,
  calendar: CalendarIcon,
  appointments: ClipboardDocumentListIcon,
  lab: BeakerIcon,
  prescription: DocumentTextIcon,
  treatment: ClipboardDocumentListIcon,
  payment: CurrencyRupeeIcon,
  queue: QueueListIcon,
  clock: ClockIcon,
  check: CheckIcon,
  x: XMarkIcon,
  search: MagnifyingGlassIcon,
  download: ArrowDownTrayIcon,
  plus: PlusIcon,
  chevronLeft: ChevronLeftIcon,
  chevronRight: ChevronRightIcon,
  bell: BellIcon,
  eye: EyeIcon,
  eyeOff: EyeSlashIcon,
  briefcase: BriefcaseIcon,
  shield: ShieldCheckIcon,
  activity: HeartIcon,
  user: UserIcon,
  creditCard: CreditCardIcon,
  phone: PhoneIcon,
  fileText: DocumentTextIcon,
  alertTriangle: ExclamationTriangleIcon,
  stethoscope: HeartIcon,
  whatsapp: ChatBubbleLeftEllipsisIcon,
  print: PrinterIcon,
  star: StarIcon,
  ward: BuildingOfficeIcon,
  bed: HomeModernIcon,
  surgery: WrenchScrewdriverIcon,
  admission: ClipboardDocumentListIcon,
  hospital: BuildingOfficeIcon,
  settings: Cog6ToothIcon,
  logout: ArrowRightOnRectangleIcon,
  chart: ChartBarIcon,
};

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  className?: string;
}

export default function Icon({ name, size = 20, color = 'currentColor', className }: IconProps) {
  const IconComponent = iconMap[name];
  if (!IconComponent) return null;
  return <IconComponent style={{ width: size, height: size, color }} className={className} />;
}
