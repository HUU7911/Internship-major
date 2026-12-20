import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';

const MESSAGES = [
  '🎄 Giáng sinh an lành cùng Shop Meal',
  '🎁 Ưu đãi đặc biệt mùa Giáng sinh',
  '🍗 Món ngon nóng hổi, giao tận nhà',
  '❄️ Miễn phí giao hàng cho đơn từ 150.000đ',
  '🎅 Đặt món ngay hôm nay để nhận ưu đãi',
];

const scroll = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

export default function PromoMarquee() {
  const group = [...MESSAGES, ...MESSAGES];

  const renderGroup = (hidden: boolean) => (
    <Box
      aria-hidden={hidden || undefined}
      sx={{ display: 'flex', flexShrink: 0, alignItems: 'center' }}
    >
      {group.map((text, i) => (
        <Box
          key={i}
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            pr: { xs: 5, md: 8 },
            whiteSpace: 'nowrap'
          }}
        >
          <LocalShippingOutlinedIcon sx={{ fontSize: 18, color: '#E5B85C' }} />
          {text}
        </Box>
      ))}
    </Box>
  );

  return (
    <Box
      role="region"
      aria-label="Thông báo khuyến mãi Giáng sinh"
      sx={{
        background: 'linear-gradient(90deg, #861B27, #B42332, #861B27)',
        color: '#fff',
        fontSize: { xs: '.82rem', md: '.88rem' },
        fontWeight: 600,
        py: 1,
        overflow: 'hidden',
        '@media (prefers-reduced-motion: reduce)': {
          overflowX: 'auto'
        }
      }}
    >
      <Box
        sx={{
          display: 'flex',
          width: 'max-content',
          animation: `${scroll} 35s linear infinite`,
          '@media (prefers-reduced-motion: reduce)': {
            animation: 'none'
          },
          '&:hover': {
            animationPlayState: 'paused'
          }
        }}
      >
        {renderGroup(false)}
        {renderGroup(true)}
      </Box>
    </Box>
  );
}
