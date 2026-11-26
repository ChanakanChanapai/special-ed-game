import React from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Droplet,
  Bus,
  Footprints,
  Bell,
  Heart,
  Smile,
  Award,
  Layers,
  XCircle
} from 'lucide-react';

interface ItemIconProps {
  name?: string;
  className?: string;
  size?: number;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ name = 'item', className = '', size = 20 }) => {
  const normalized = (name || '').toLowerCase();

  if (normalized.includes('paste') || normalized.includes('brush') || normalized.includes('ฟัน') || normalized.includes('แปรง') || normalized.includes('sparkle')) {
    return <Smile size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('angle') || normalized.includes('degree') || normalized.includes('องศา')) {
    return <Layers size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('clean') || normalized.includes('water') || normalized.includes('น้ำ')) {
    return <Droplet size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('bus') || normalized.includes('รถ')) {
    return <Bus size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('walk') || normalized.includes('ข้าม') || normalized.includes('เดิน')) {
    return <Footprints size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('bell') || normalized.includes('กริ่ง')) {
    return <Bell size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('danger') || normalized.includes('alert') || normalized.includes('อันตราย') || normalized.includes('ระวัง')) {
    return <AlertTriangle size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('hand') || normalized.includes('จับ') || normalized.includes('แบ่งปัน')) {
    return <Heart size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('safe') || normalized.includes('ปลอดภัย')) {
    return <ShieldCheck size={size} className={`text-zinc-800 ${className}`} />;
  }
  if (normalized.includes('block') || normalized.includes('ห้าม')) {
    return <XCircle size={size} className={`text-zinc-800 ${className}`} />;
  }

  return <Award size={size} className={`text-zinc-800 ${className}`} />;
};
