import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import SearchIcon from '@mui/icons-material/Search';
import { useState, FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function ChristmasSearchBox() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [keyword, setKeyword] = useState(params.get('q') ?? '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const value = keyword.trim();

    navigate(
      value
        ? `/?q=${encodeURIComponent(value)}`
        : '/'
    );
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        display: 'flex',
        alignItems: 'center',
        bgcolor: '#fff',
        border: '1px solid #d8c9a5',
        p: 1,
        gap: 1,
        minHeight: 58,
      }}
    >
      <SearchIcon sx={{ color: '#88734c', ml: 1 }} />

      <Box
        component="input"
        value={keyword}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setKeyword(e.target.value)
        }
        placeholder="Tìm kiếm món ăn yêu thích..."
        sx={{
          flex: 1,
          minWidth: 0,
          border: 0,
          outline: 0,
          fontSize: 14,
          bgcolor: 'transparent',
          color: '#253329',
          '&::placeholder': {
            color: '#999',
          },
        }}
      />

      <Button
        type="submit"
        variant="contained"
        sx={{
          bgcolor: '#a9232d',
          color: '#fff',
          borderRadius: 0,
          px: { xs: 1.5, sm: 3 },
          height: 42,
          fontSize: 11,
          letterSpacing: 1.5,
          fontWeight: 700,
          whiteSpace: 'nowrap',
          '&:hover': {
            bgcolor: '#801b24',
          },
        }}
      >
        TÌM KIẾM
      </Button>
    </Box>
  );
}

export default function HomeHero() {
  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        minHeight: {
          xs: 580,
          sm: 620,
          md: 690,
        },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: `
          linear-gradient(
            rgba(5, 17, 11, 0.58),
            rgba(5, 17, 11, 0.65)
          ),
          url('/christmas-hero.webp')
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        overflow: 'hidden',
        color: '#fff',

        '&::before': {
          content: '""',
          position: 'absolute',
          inset: { xs: 8, md: 20 },
          border: '1px solid rgba(222,190,125,.65)',
          pointerEvents: 'none',
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 1050,
          px: 3,
          py: 7,
          textAlign: 'center',
        }}
      >
        <Typography
          sx={{
            color: '#e8c98c',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 5,
            mb: 3,
          }}
        >
          ✧ SEASON OF JOY · SHOP MEAL ✧
        </Typography>

        <Typography
          component="h1"
          sx={{
            fontFamily: 'Georgia, serif',
            fontSize: {
              xs: '2.7rem',
              sm: '4rem',
              md: '5.2rem',
            },
            fontWeight: 400,
            lineHeight: 1.15,
            color: '#fff',
            textShadow: '0 4px 20px rgba(0,0,0,.5)',
          }}
        >
          Đón mùa lễ hội

          <Box
            component="span"
            sx={{
              display: 'block',
              fontStyle: 'italic',
              color: '#f0d9a7',
            }}
          >
            Trọn vị yêu thương
          </Box>
        </Typography>

        <Typography
          sx={{
            maxWidth: 600,
            mx: 'auto',
            mt: 3,
            lineHeight: 1.8,
            color: 'rgba(255,255,255,.9)',
            fontSize: {
              xs: 14,
              md: 16,
            },
          }}
        >
          Thưởng thức những món ăn tuyệt vời,
          chia sẻ khoảnh khắc ấm áp cùng gia đình
          và bạn bè trong mùa Giáng sinh.
        </Typography>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 2,
            mt: 4,
            flexWrap: 'wrap',
          }}
        >
          <Button
            href="#christmas-menu"
            variant="contained"
            sx={{
              bgcolor: '#ad2933',
              borderRadius: 0,
              color: '#fff',
              px: 4,
              py: 1.5,
              letterSpacing: 2,
              fontSize: 11,
              fontWeight: 700,
              '&:hover': {
                bgcolor: '#811c25',
              },
            }}
          >
            KHÁM PHÁ THỰC ĐƠN
          </Button>

          <Button
            component={RouterLink}
            to="/cart"
            variant="outlined"
            sx={{
              borderColor: '#e8c98c',
              color: '#f0d9a7',
              borderRadius: 0,
              px: 4,
              py: 1.5,
              letterSpacing: 2,
              fontSize: 11,
              '&:hover': {
                borderColor: '#fff',
                bgcolor: 'rgba(255,255,255,.1)',
              },
            }}
          >
            GIỎ HÀNG
          </Button>
        </Box>

        <Box
          sx={{
            mt: 6,
            maxWidth: 800,
            mx: 'auto',
            p: {
              xs: 1.5,
              md: 2,
            },
            bgcolor: 'rgba(255,255,255,.97)',
            boxShadow: '0 15px 50px rgba(0,0,0,.3)',
          }}
        >
          <Typography
            sx={{
              color: '#80643b',
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: 2,
              mb: 1.5,
              textAlign: 'left',
            }}
          >
            TÌM MÓN NGON CHO BỮA TIỆC CỦA BẠN
          </Typography>

          <ChristmasSearchBox />
        </Box>
      </Box>
    </Box>
  );
}
