
import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function ChristmasHero() {
  return (
    <Box className="christmas-hero">
      <Box className="christmas-hero-content">
        <Typography
          component="h1"
          sx={{ fontFamily: 'Georgia, serif' }}
        >
          GIÁNG SINH THƯỢNG HẠNG
        </Typography>

        <Typography component="h2">
          ƯU ĐÃI ĐẲNG CẤP, COMBO HOÀNG GIA
        </Typography>

        <Typography component="p">
          Thưởng thức ẩm thực đẳng cấp cùng hương vị
          Giáng sinh thượng hạng. Giao tận nơi trong
          hộp quà nhung sang trọng.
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
            className="christmas-button"
            variant="contained"
          >
            Đặt ngay · Trải nghiệm
          </Button>

          <Button
            component="a"
            href="#christmas-menu"
            className="christmas-button"
            variant="outlined"
            sx={{
              color: '#f1d99c',
              borderColor: '#d6b36b',
            }}
          >
            Xem thực đơn
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
