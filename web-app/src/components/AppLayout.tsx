
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  ListItemIcon,
  Menu,
  MenuItem,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LogoutIcon from '@mui/icons-material/Logout';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import LocalCafeIcon from '@mui/icons-material/LocalCafe';
import RamenDiningIcon from '@mui/icons-material/RamenDining';
import RiceBowlIcon from '@mui/icons-material/RiceBowl';
import EmojiFoodBeverageIcon from '@mui/icons-material/EmojiFoodBeverage';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ClearIcon from '@mui/icons-material/Clear';

import {
  FormEvent,
  ElementType,
  lazy,
  Suspense,
  useEffect,
  useState,
} from 'react';

import {
  Link as RouterLink,
  Outlet,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { bannerApi, productApi } from '../api/services';
import type { Banner } from '../api/types';

import { useAuth } from '../auth/AuthContext';
import { useCart } from '../context/CartContext';
import { categoryLabel } from '../utils/format';

import AuthImage from './AuthImage';
import Footer from './Footer';
import LazyOnVisible from './LazyOnVisible';
import PromoMarquee from './PromoMarquee';

const PostLayout = lazy(() => import('./PostLayout'));

// ==========================================
// MERRYBITE THEME
// ==========================================

const COLORS = {
  red: '#650f13',
  redLight: '#8d2023',
  redDark: '#350d0e',

  gold: '#d6b36b',
  goldLight: '#f1d99c',

  cream: '#f7eedb',
  white: '#fffaf0',

  text: '#321b15',
  muted: '#806b54',

  border: '#c6a45d',
};

const CATEGORY_ICON: Record<string, ElementType> = {
  CAFE: LocalCafeIcon,
  NOODLE: RamenDiningIcon,
  RICE: RiceBowlIcon,
  MILK_TEA: EmojiFoodBeverageIcon,
};

const DEFAULT_CATEGORIES = [
  'CAFE',
  'NOODLE',
  'RICE',
  'MILK_TEA',
];

// ==========================================
// SEARCH BOX
// ==========================================

function SearchBox() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const urlQ = params.get('q') ?? '';

  const [q, setQ] = useState(urlQ);

  useEffect(() => {
    setQ(urlQ);
  }, [urlQ]);

  const submit = (e: FormEvent) => {
    e.preventDefault();

    const value = q.trim();

    navigate(
      value
        ? `/?q=${encodeURIComponent(value)}`
        : '/'
    );
  };

  return (
    <Box
      component="form"
      onSubmit={submit}
      sx={{ width: '100%' }}
    >
      <TextField
        fullWidth
        size="small"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Tìm món ăn yêu thích..."
        inputProps={{
          'aria-label': 'Tìm kiếm món ăn',
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon
                sx={{
                  color: COLORS.gold,
                  fontSize: 19,
                }}
              />
            </InputAdornment>
          ),

          endAdornment: q ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={() => {
                  setQ('');
                  navigate('/');
                }}
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : null,
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            height: 36,
            borderRadius: '7px',
            color: COLORS.cream,
            background: 'rgba(255,255,255,.06)',

            '& fieldset': {
              borderColor: COLORS.gold,
            },

            '&:hover fieldset': {
              borderColor: COLORS.goldLight,
            },

            '&.Mui-focused fieldset': {
              borderColor: COLORS.goldLight,
            },
          },

          '& input': {
            fontSize: 12,
            py: 1,
          },

          '& input::placeholder': {
            color: '#d8c6a5',
            opacity: 1,
          },
        }}
      />
    </Box>
  );
}

// ==========================================
// CATEGORY SIDEBAR
// ==========================================

function CategorySidebar() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const active = params.get('category') ?? '';

  const [names, setNames] = useState<string[]>(
    DEFAULT_CATEGORIES
  );

  useEffect(() => {
    let live = true;

    productApi
      .categories()
      .then((list) => {
        if (live && list.length > 0) {
          setNames(list.map((item) => item.name));
        }
      })
      .catch(() => undefined);

    return () => {
      live = false;
    };
  }, []);

  return (
    <Box
      sx={{
        display: {
          xs: 'none',
          md: 'flex',
        },

        flexDirection: 'column',
        gap: 1,

        bgcolor: COLORS.cream,
        border: `1px solid ${COLORS.gold}`,
        borderRadius: 2,
        p: 2,
      }}
    >
      <Typography
        sx={{
          color: COLORS.red,
          fontWeight: 800,
          fontSize: 12,
          letterSpacing: 1,
          mb: 1,
        }}
      >
        THỰC ĐƠN
      </Typography>

      <Divider
        sx={{
          borderColor: COLORS.gold,
          mb: 1,
        }}
      />

      {names.map((name) => {
        const Icon = CATEGORY_ICON[name] ?? FastfoodIcon;

        const selected = active === name;

        return (
          <Box
            key={name}
            component="button"
            onClick={() =>
              navigate(
                selected
                  ? '/'
                  : `/?category=${encodeURIComponent(name)}`
              )
            }
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,

              width: '100%',
              p: 1.2,

              border: 0,
              borderRadius: 1,

              cursor: 'pointer',
              textAlign: 'left',

              color: selected
                ? COLORS.red
                : COLORS.text,

              bgcolor: selected
                ? 'rgba(169,35,45,.1)'
                : 'transparent',

              '&:hover': {
                bgcolor: 'rgba(169,35,45,.08)',
              },
            }}
          >
            <Icon
              sx={{
                color: COLORS.red,
                fontSize: 20,
              }}
            />

            <Typography
              sx={{
                flex: 1,
                fontSize: 13,
                fontWeight: selected ? 700 : 500,
              }}
            >
              {categoryLabel(name)}
            </Typography>

            <ChevronRightIcon
              sx={{
                color: COLORS.gold,
                fontSize: 18,
              }}
            />
          </Box>
        );
      })}
    </Box>
  );
}

// ==========================================
// PROMO SLIDER
// ==========================================

function PromoSlider() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let live = true;

    bannerApi
      .list()
      .then((list) => {
        if (live) {
          setBanners(list);
          setIndex(0);
        }
      })
      .catch((error) => {
        console.error('Cannot load banners:', error);
      });

    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (banners.length < 2) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (
        current + 1
      ) % banners.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [banners.length]);

  const next = () => {
    setIndex((current) => (
      current + 1
    ) % banners.length);
  };

  const prev = () => {
    setIndex((current) => (
      current - 1 + banners.length
    ) % banners.length);
  };

  return (
    <Box
      sx={{
        position: 'relative',
        height: {
          xs: 180,
          sm: 260,
          md: 350,
        },

        border: `2px solid ${COLORS.gold}`,
        borderRadius: 2,
        overflow: 'hidden',

        background: COLORS.redDark,
      }}
    >
      {banners.length > 0 ? (
        <>
          {banners.map((banner, i) => (
            <Box
              key={banner.id}
              sx={{
                position: 'absolute',
                inset: 0,

                opacity: i === index ? 1 : 0,

                transition: 'opacity .7s ease',

                pointerEvents:
                  i === index ? 'auto' : 'none',
              }}
            >
              {i === index && (
                <AuthImage
                  src={banner.url}
                  alt={`Banner ${i + 1}`}
                  priority={i === 0}
                  width="100%"
                  height="100%"
                  sx={{
                    objectFit: 'cover',
                  }}
                />
              )}
            </Box>
          ))}

          {banners.length > 1 && (
            <>
              <IconButton
                onClick={prev}
                aria-label="Banner trước"
                sx={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',

                  color: COLORS.red,
                  bgcolor: COLORS.cream,

                  '&:hover': {
                    bgcolor: COLORS.goldLight,
                  },
                }}
              >
                ‹
              </IconButton>

              <IconButton
                onClick={next}
                aria-label="Banner tiếp theo"
                sx={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',

                  color: COLORS.red,
                  bgcolor: COLORS.cream,

                  '&:hover': {
                    bgcolor: COLORS.goldLight,
                  },
                }}
              >
                ›
              </IconButton>

              <Box
                sx={{
                  position: 'absolute',
                  bottom: 12,
                  left: 0,
                  right: 0,

                  display: 'flex',
                  justifyContent: 'center',
                  gap: 1,
                }}
              >
                {banners.map((banner, i) => (
                  <Box
                    key={banner.id}
                    component="button"
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => setIndex(i)}
                    sx={{
                      width: i === index ? 24 : 8,
                      height: 8,

                      border: 0,
                      borderRadius: 5,

                      cursor: 'pointer',

                      bgcolor: i === index
                        ? COLORS.gold
                        : COLORS.cream,
                    }}
                  />
                ))}
              </Box>
            </>
          )}
        </>
      ) : (
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',

            background:
              'linear-gradient(135deg,#650f13,#350d0e)',

            color: COLORS.gold,
          }}
        >
          <Typography
            sx={{
              fontFamily: 'Georgia, serif',
              fontSize: {
                xs: 22,
                md: 32,
              },
              fontStyle: 'italic',
            }}
          >
            Merry Christmas
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// ==========================================
// CHRISTMAS HERO
// ==========================================

function ChristmasHero() {
  return (
    <>
      <Box
        sx={{
          minHeight: {
            xs: 400,
            md: 310,
          },

          display: 'flex',
          alignItems: 'center',

          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(55,5,8,.96) 0%,
              rgba(75,8,10,.88) 48%,
              rgba(75,8,10,.1) 100%
            ),
            url('/christmas-hero.webp')
          `,

          backgroundSize: 'cover',
          backgroundPosition: 'center',

          borderBottom: `2px solid ${COLORS.gold}`,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              maxWidth: 550,
              py: 5,
            }}
          >
            <Typography
              sx={{
                color: COLORS.gold,
                fontSize: {
                  xs: 11,
                  md: 13,
                },
                fontWeight: 800,
                letterSpacing: 2,
                mb: 2,
              }}
            >
              ✨ MERRYBITE CHRISTMAS COLLECTION ✨
            </Typography>

            <Typography
              component="h1"
              sx={{
                fontFamily: 'Georgia, serif',
                fontSize: {
                  xs: 29,
                  sm: 38,
                  md: 46,
                },

                lineHeight: 1.2,
                fontWeight: 700,

                color: COLORS.gold,
              }}
            >
              GIÁNG SINH THƯỢNG HẠNG
            </Typography>

            <Typography
              sx={{
                color: COLORS.goldLight,
                fontFamily: 'Georgia, serif',
                fontWeight: 700,

                fontSize: {
                  xs: 17,
                  md: 24,
                },

                mt: 1,
              }}
            >
              ƯU ĐÃI ĐẲNG CẤP, COMBO HOÀNG GIA
            </Typography>

            <Typography
              sx={{
                mt: 2,
                color: COLORS.cream,
                fontSize: 13,
                lineHeight: 1.8,
                maxWidth: 460,
              }}
            >
              Thưởng thức ẩm thực nhanh đẳng cấp cùng
              hương vị Giáng sinh thượng hạng. Giao tận
              nơi trong hộp quà nhung sang trọng.
            </Typography>

            <Box
              sx={{
                display: 'flex',
                gap: 1.5,
                mt: 3,
                flexWrap: 'wrap',
              }}
            >
              <Button
                component={RouterLink}
                to="/"
                variant="contained"
                sx={{
                  background:
                    'linear-gradient(180deg,#e8cb85,#bd9448)',

                  color: '#38120e',

                  border: `1px solid ${COLORS.goldLight}`,
                  borderRadius: 1,

                  fontWeight: 800,
                  fontSize: 12,

                  '&:hover': {
                    bgcolor: COLORS.goldLight,
                  },
                }}
              >
                Đặt ngay · Trải nghiệm
              </Button>

              <Button
                component="a"
                href="#christmas-menu"
                variant="outlined"
                sx={{
                  color: COLORS.goldLight,
                  borderColor: COLORS.gold,
                  borderRadius: 1,
                  fontWeight: 700,
                  fontSize: 12,

                  '&:hover': {
                    borderColor: COLORS.goldLight,
                    bgcolor: 'rgba(255,255,255,.08)',
                  },
                }}
              >
                Xem thực đơn
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* PROMOTION STRIP */}

      <Box
        sx={{
          bgcolor: COLORS.red,

          borderBottom: `1px solid ${COLORS.gold}`,

          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',

          flexWrap: 'wrap',
          gap: {
            xs: 1.5,
            md: 4,
          },

          py: 1.5,
          px: 2,
        }}
      >
        {[
          '🎁 Tặng quà Giáng Sinh cho đơn từ 299k',
          '🚚 Giao hàng VIP - Miễn phí 5km',
          '⚡ Giao nhanh thượng hạng 15 phút',
        ].map((item) => (
          <Typography
            key={item}
            sx={{
              color: COLORS.goldLight,
              fontSize: 12,
              fontWeight: 500,
              textAlign: 'center',
            }}
          >
            {item}
          </Typography>
        ))}
      </Box>
    </>
  );
}

// ==========================================
// MAIN APP LAYOUT
// ==========================================

export default function AppLayout() {
  const {
    isAuthenticated,
    isStaff,
    profile,
    info,
    logout,
  } = useAuth();

  const { count } = useCart();

  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  const [anchor, setAnchor] =
    useState<HTMLElement | null>(null);

  const displayName =
    profile?.firstName ||
    profile?.username ||
    'Tài khoản';

  const closeMenu = () => {
    setAnchor(null);
  };

  const go = (path: string) => {
    closeMenu();
    navigate(path);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',

        display: 'flex',
        flexDirection: 'column',

        bgcolor: COLORS.redDark,
      }}
    >
      {/* PROMO MARQUEE */}

      <PromoMarquee />

      {/* HEADER */}

      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: COLORS.red,
          color: COLORS.cream,

          borderBottom: `2px solid ${COLORS.gold}`,

          zIndex: 1100,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar
            disableGutters
            sx={{
              minHeight: {
                xs: 60,
                md: 70,
              },

              gap: {
                xs: 1,
                md: 2,
              },
            }}
          >
            {/* LOGO */}

            <Box
              component={RouterLink}
              to="/"
              sx={{
                display: 'flex',
                flexDirection: 'column',

                textDecoration: 'none',

                flexShrink: 0,
                mr: {
                  md: 2,
                },
              }}
            >
              <Typography
                sx={{
                  color: COLORS.gold,
                  fontFamily: 'Georgia, serif',
                  fontSize: {
                    xs: 19,
                    md: 25,
                  },
                  fontWeight: 700,
                  fontStyle: 'italic',
                  lineHeight: 1.1,
                }}
              >
                🍔 MerryBite
              </Typography>

              <Typography
                sx={{
                  color: COLORS.goldLight,
                  fontSize: 8,
                  letterSpacing: 0.5,
                  textAlign: 'center',
                }}
              >
                Gourmet Fast Food & Delivery
              </Typography>
            </Box>

            {/* DESKTOP NAVIGATION */}

            <Box
              sx={{
                display: {
                  xs: 'none',
                  md: 'flex',
                },

                alignItems: 'center',
                gap: 2,
                flexShrink: 0,
              }}
            >
              {[
                {
                  label: 'Trang Chủ',
                  path: '/',
                },
                {
                  label: 'Thực Đơn Giáng Sinh',
                  path: '/#christmas-menu',
                },
                {
                  label: 'Ưu Đãi Đặc Biệt',
                  path: '/#christmas-menu',
                },
                {
                  label: 'Giao Hàng',
                  path: '/orders',
                },
                {
                  label: 'Về Chúng Tôi',
                  path: '/about',
                },
              ].map((item) => (
                <Button
                  key={item.label}
                  component={RouterLink}
                  to={item.path}
                  sx={{
                    minWidth: 'auto',
                    px: 0.5,

                    color: COLORS.cream,
                    fontSize: 12,
                    fontWeight: 500,

                    whiteSpace: 'nowrap',

                    '&:hover': {
                      color: COLORS.gold,
                      bgcolor: 'transparent',
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            {/* SEARCH */}

            <Box
              sx={{
                flex: 1,
                maxWidth: 200,
                ml: {
                  xs: 'auto',
                  md: 1,
                },

                display: {
                  xs: 'none',
                  sm: 'block',
                },
              }}
            >
              <SearchBox />
            </Box>

            {/* CART */}

            <IconButton
              component={RouterLink}
              to="/cart"
              aria-label="Giỏ hàng"
              sx={{
                color: COLORS.gold,

                '&:hover': {
                  bgcolor: 'rgba(255,255,255,.08)',
                },
              }}
            >
              <Badge
                badgeContent={count}
                sx={{
                  '& .MuiBadge-badge': {
                    bgcolor: COLORS.gold,
                    color: COLORS.redDark,
                    fontWeight: 800,
                  },
                }}
              >
                <ShoppingCartOutlinedIcon />
              </Badge>
            </IconButton>

            {/* ACCOUNT */}

            {isAuthenticated ? (
              <>
                <IconButton
                  onClick={(e) => setAnchor(e.currentTarget)}
                  aria-label="Tài khoản"
                  sx={{
                    p: 0.5,
                    color: COLORS.gold,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 35,
                      height: 35,

                      bgcolor: COLORS.gold,
                      color: COLORS.red,

                      border: `1px solid ${COLORS.goldLight}`,

                      overflow: 'hidden',
                    }}
                  >
                    {profile?.avatar ? (
                      <AuthImage
                        src={profile.avatar}
                        alt={displayName}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      displayName.charAt(0).toUpperCase()
                    )}
                  </Avatar>
                </IconButton>

                <Menu
                  anchorEl={anchor}
                  open={Boolean(anchor)}
                  onClose={closeMenu}
                  slotProps={{
                    paper: {
                      sx: {
                        mt: 1,
                        minWidth: 220,

                        bgcolor: COLORS.cream,
                        color: COLORS.text,

                        border: `1px solid ${COLORS.gold}`,
                        borderRadius: 2,
                      },
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography
                      fontWeight={800}
                      sx={{ color: COLORS.red }}
                    >
                      {displayName}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {info?.roles?.join(', ') ?? ''}
                    </Typography>
                  </Box>

                  <Divider />

                  <MenuItem onClick={() => go('/profile')}>
                    <ListItemIcon>
                      <PersonOutlineIcon fontSize="small" />
                    </ListItemIcon>
                    Hồ sơ cá nhân
                  </MenuItem>

                  <MenuItem onClick={() => go('/orders')}>
                    <ListItemIcon>
                      <ReceiptLongIcon fontSize="small" />
                    </ListItemIcon>
                    Đơn hàng của tôi
                  </MenuItem>

                  {isStaff && (
                    <MenuItem onClick={() => go('/my-posts')}>
                      <ListItemIcon>
                        <ArticleOutlinedIcon fontSize="small" />
                      </ListItemIcon>
                      Bài viết của tôi
                    </MenuItem>
                  )}

                  {isStaff && (
                    <MenuItem onClick={() => go('/admin')}>
                      <ListItemIcon>
                        <AdminPanelSettingsIcon fontSize="small" />
                      </ListItemIcon>
                      Quản trị hệ thống
                    </MenuItem>
                  )}

                  <Divider />

                  <MenuItem
                    onClick={async () => {
                      closeMenu();
                      await logout();
                      navigate('/');
                    }}
                    sx={{
                      color: COLORS.red,
                    }}
                  >
                    <ListItemIcon>
                      <LogoutIcon
                        fontSize="small"
                        sx={{ color: COLORS.red }}
                      />
                    </ListItemIcon>

                    Đăng xuất
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                component={RouterLink}
                to="/login"
                sx={{
                  minWidth: 'auto',

                  px: {
                    xs: 1.2,
                    md: 2,
                  },

                  py: 0.8,

                  bgcolor: COLORS.gold,
                  color: COLORS.redDark,

                  border: `1px solid ${COLORS.goldLight}`,
                  borderRadius: 1,

                  fontWeight: 800,
                  fontSize: 11,

                  whiteSpace: 'nowrap',

                  '&:hover': {
                    bgcolor: COLORS.goldLight,
                  },
                }}
              >
                Đăng nhập
              </Button>
            )}
          </Toolbar>

          {/* MOBILE SEARCH */}

          <Box
            sx={{
              display: {
                xs: 'block',
                sm: 'none',
              },
              pb: 1.5,
            }}
          >
            <SearchBox />
          </Box>
        </Container>
      </AppBar>

      {/* HOME PAGE */}

      {isHome && (
        <>
          <ChristmasHero />

          <Container
            maxWidth="lg"
            sx={{
              pt: 3,
            }}
          >
            <CategorySidebar />
          </Container>
        </>
      )}

      {/* MAIN CONTENT */}

      <Container
        component="main"
        maxWidth="lg"
        id={isHome ? 'christmas-menu' : undefined}
        sx={{
          flexGrow: 1,
          py: {
            xs: 3,
            md: 4,
          },
        }}
      >
        {isHome && (
          <>
            <Typography
              component="h2"
              sx={{
                color: COLORS.gold,
                fontFamily: 'Georgia, serif',
                fontWeight: 700,
                fontSize: 19,
                mb: 2,
              }}
            >
              HOT DEALS & PREMIUM SELECTION
            </Typography>

            <PromoSlider />

            <Divider
              sx={{
                my: 4,
                borderColor: 'rgba(214,179,107,.4)',
              }}
            />
          </>
        )}

        <Outlet />
      </Container>

      {/* POSTS */}

      {isHome && (
        <LazyOnVisible>
          <Suspense fallback={null}>
            <PostLayout />
          </Suspense>
        </LazyOnVisible>
      )}

      {/* FOOTER */}

      <Footer />
    </Box>
  );
}
