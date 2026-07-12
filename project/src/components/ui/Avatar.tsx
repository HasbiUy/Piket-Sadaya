import { getInitials } from '../../lib/utils';

interface AvatarProps {
  name: string;
  photo?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const sizes = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

export function Avatar({ name, photo, size = 'md' }: AvatarProps) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover ring-2 ring-cream-300`}
      />
    );
  }
  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-brown-600 to-brown-800 flex items-center justify-center ring-2 ring-cream-300 shrink-0`}>
      <span className="font-semibold text-cream-100">{getInitials(name)}</span>
    </div>
  );
}
