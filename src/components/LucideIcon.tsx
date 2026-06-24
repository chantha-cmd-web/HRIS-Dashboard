import React from 'react';
import * as Icons from 'lucide-react';

interface LucideIconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
  size?: number;
}

// Map common names from the original FontAwesome design into Lucide matches
const iconMapping: Record<string, string> = {
  'Award': 'Award',
  'Certificate': 'Award',
  'MessageSquare': 'MessageSquare',
  'CommentDots': 'MessageSquare',
  'Gavel': 'Gavel',
  'BookOpen': 'BookOpen',
  'Disciplinary': 'BookOpen',
  'FileCheck': 'FileCheck',
  'Visa': 'FileCheck',
  'UserX': 'UserMinus',
  'MinusCircle': 'Minus',
  'Search': 'Search',
  'TrendingUp': 'TrendingUp',
  'FileText': 'FileText',
  'BarChart3': 'BarChart3',
  'Activity': 'Activity',
  'GitBranch': 'GitBranch',
  'ClipboardList': 'ClipboardList',
  'Globe': 'Globe',
  'QrCode': 'QrCode',
  'FileSpreadsheet': 'FileSpreadsheet',
  'Database': 'Database',
  'UserMinus': 'UserMinus',
  'Building': 'Building',
  'Calculator': 'Calculator',
  'FolderOpen': 'FolderOpen',
  'Receipt': 'Receipt',
  'Cloud': 'Cloud',
  'Clock': 'Clock',
  'DollarSign': 'DollarSign',
  'Phone': 'Phone',
  'Contact': 'Contact',
  'Calendar': 'Calendar',
  'Fingerprint': 'Fingerprint',
  'Palmtree': 'Palmtree',
  'Percent': 'Percent',
  'Mail': 'Mail',
  'GraduationCap': 'GraduationCap',
  'UserPlus': 'UserPlus',
  'Users': 'Users',
  'HelpCircle': 'HelpCircle',
  'Palette': 'Palette',
  'Link': 'Link',
  'Building2': 'Building',
  'Shield': 'Shield',
  'ShieldAlert': 'Shield',
  'Coins': 'Coins',
  'Settings': 'Settings',
  'Star': 'Star',
  'Heart': 'Heart',
  'Flame': 'Flame',
  'Book': 'Book',
  'MapPin': 'MapPin',
};

export const LucideIcon: React.FC<LucideIconProps> = ({ name, className = '', style, size = 18 }) => {
  const mappedName = iconMapping[name] || name;
  const IconComponent = (Icons as any)[mappedName] || Icons.Link;

  return <IconComponent className={className} style={style} size={size} />;
};

export const AVAILABLE_ICONS = [
  'Award',
  'MessageSquare',
  'Gavel',
  'BookOpen',
  'FileCheck',
  'UserMinus',
  'MinusCircle',
  'Search',
  'TrendingUp',
  'FileText',
  'BarChart3',
  'Activity',
  'GitBranch',
  'ClipboardList',
  'Globe',
  'QrCode',
  'FileSpreadsheet',
  'Database',
  'Building',
  'Calculator',
  'FolderOpen',
  'Receipt',
  'Cloud',
  'Clock',
  'DollarSign',
  'Phone',
  'Contact',
  'Calendar',
  'Fingerprint',
  'Palmtree',
  'Percent',
  'Mail',
  'GraduationCap',
  'UserPlus',
  'Users',
  'HelpCircle',
  'Palette',
  'Link',
  'Shield',
  'Coins',
  'Settings',
];
