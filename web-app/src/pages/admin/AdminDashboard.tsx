
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import RefreshIcon from '@mui/icons-material/Refresh';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

import { Link as RouterLink } from 'react-router-dom';

import { orderApi } from '../../api/services';
import type { Order } from '../../api/types';

import { getErrorMessage } from '../../api/client';
import { formatDateTime, formatPrice } from '../../utils/format';
import OrderStatusChip from '../../components/OrderStatusChip';
import { useOrderSocket } from '../../hooks/useOrderSocket';

const PAGE_SIZE = 10;

interface HourStat {
  hour: number;
  revenue: number;
  orderCount: number;
}

interface BestSeller {
  productName: string;
  quantity: number;
  revenue: number;
}

const isToday = (dateString: string) => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return false;

  const now = new Date();

  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
};

/**
 * Lấy toàn bộ đơn hàng thông qua API phân trang hiện có.
 *
 * Backend hiện tại chưa có API thống kê tổng hợp,
 * nên frontend phải tổng hợp từ dữ liệu Order thực tế.
 */
async function fetchAllOrders(): Promise<Order[]> {
  const firstPage = await orderApi.adminList(1, PAGE_SIZE);

  const allOrders = [...firstPage.data];

  for (let page = 2; page <= firstPage.totalPage; page++) {
    const result = await orderApi.adminList(page, PAGE_SIZE);
    allOrders.push(...result.data);
  }

  return allOrders;
}

function buildHourlyStats(orders: Order[]): HourStat[] {
  const result: HourStat[] = Array.from(
    { length: 15 },
    (_, index) => ({
      hour: index + 7,
      revenue: 0,
      orderCount: 0,
    }),
  );

  for (const order of orders) {
    if (!isToday(order.createdAt)) continue;
    if (order.status === 'CANCELLED') continue;

    const date = new Date(order.createdAt);
    const hour = date.getHours();

    const stat = result.find((item) => item.hour === hour);

    if (!stat) continue;

    stat.orderCount++;

    if (order.paymentStatus === 'PAID') {
      stat.revenue += Number(order.totalAmount || 0);
    }
  }

  return result;
}

function buildBestSellers(orders: Order[]): BestSeller[] {
  const products = new Map<string, BestSeller>();

  for (const order of orders) {
    if (!isToday(order.createdAt)) continue;
    if (order.status === 'CANCELLED') continue;

    for (const item of order.items ?? []) {
      const name = item.productName || 'Món không xác định';

      const current = products.get(name) ?? {
        productName: name,
        quantity: 0,
        revenue: 0,
      };

      current.quantity += Number(item.quantity || 0);
      current.revenue += Number(item.subTotal || 0);

      products.set(name, current);
    }
  }

  return Array.from(products.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
}

function RevenueChart({ data }: { data: HourStat[] }) {
  const maxRevenue = Math.max(
    ...data.map((item) => item.revenue),
    1,
  );

  const maxOrders = Math.max(
    ...data.map((item) => item.orderCount),
    1,
  );

  const revenuePoints = data.map((item, index) => {
    const x = 45 + index * (625 / 14);
    const y = 160 - (item.revenue / maxRevenue) * 125;

    return `${x},${y}`;
  }).join(' ');

  const orderPoints = data.map((item, index) => {
    const x = 45 + index * (625 / 14);
    const y = 160 - (item.orderCount / maxOrders) * 125;

    return `${x},${y}`;
  }).join(' ');

  return (
    <Box sx={{ width: '100%', overflow: 'hidden' }}>
      <svg
        viewBox="0 0 700 205"
        width="100%"
        role="img"
        aria-label="Doanh thu và số lượng đơn hàng theo giờ hôm nay"
        preserveAspectRatio="none"
      >
        {[35, 75, 115, 155].map((y) => (
          <line
            key={y}
            x1="45"
            y1={y}
            x2="680"
            y2={y}
            stroke="#e8ebee"
            strokeDasharray="4 4"
          />
        ))}

        <polyline
          points={revenuePoints}
          fill="none"
          stroke="#ed8739"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <polyline
          points={orderPoints}
          fill="none"
          stroke="#36a879"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {data.map((item, index) => {
          const x = 45 + index * (625 / 14);

          return (
            <g key={item.hour}>
              <circle
                cx={x}
                cy={160 - (item.revenue / maxRevenue) * 125}
                r="3"
                fill="#ed8739"
              />

              <circle
                cx={x}
                cy={160 - (item.orderCount / maxOrders) * 125}
                r="3"
                fill="#36a879"
              />

              {index % 2 === 0 && (
                <text
                  x={x}
                  y="190"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#77818b"
                >
                  {`${item.hour}:00`}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <Stack
        direction="row"
        justifyContent="center"
        spacing={3}
        sx={{ mt: 1 }}
      >
        <Typography fontSize={12} color="#ed8739">
          ● Doanh thu đã thanh toán
        </Typography>

        <Typography fontSize={12} color="#36a879">
          ● Số đơn hàng
        </Typography>
      </Stack>
    </Box>
  );
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      setError('');

      const result = await fetchAllOrders();

      setOrders(result);
      setLastUpdated(new Date());
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Tự cập nhật khi có đơn mới hoặc trạng thái đơn thay đổi.
  useOrderSocket({
    enabled: true,
    onOrderCreated: () => {
      void load();
    },
    onStatusChanged: () => {
      void load();
    },
  });

  const todayOrders = useMemo(
    () => orders.filter((order) => isToday(order.createdAt)),
    [orders],
  );

  const paidTodayOrders = useMemo(
    () => todayOrders.filter(
      (order) =>
        order.paymentStatus === 'PAID' &&
        order.status !== 'CANCELLED',
    ),
    [todayOrders],
  );

  const revenueToday = paidTodayOrders.reduce(
    (sum, order) => sum + Number(order.totalAmount || 0),
    0,
  );

  const pendingOrders = todayOrders.filter(
    (order) => order.status === 'PENDING',
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === 'COMPLETED',
  ).length;

  const hourlyStats = useMemo(
    () => buildHourlyStats(orders),
    [orders],
  );

  const bestSellers = useMemo(
    () => buildBestSellers(orders),
    [orders],
  );

  const recentOrders = useMemo(
    () =>
      [...todayOrders]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [todayOrders],
  );

  const stats = [
    {
      title: 'Doanh thu đã thanh toán hôm nay',
      value: formatPrice(revenueToday),
      description: `${paidTodayOrders.length} đơn đã thanh toán`,
      icon: <TrendingUpIcon />,
      color: '#ed8739',
    },
    {
      title: 'Đơn hàng hôm nay',
      value: `${todayOrders.length} đơn`,
      description: 'Tổng đơn được tạo hôm nay',
      icon: <ShoppingBagIcon />,
      color: '#e6a23c',
    },
    {
      title: 'Đơn chờ xác nhận',
      value: `${pendingOrders} đơn`,
      description: 'Đang chờ nhân viên xử lý',
      icon: <PendingActionsIcon />,
      color: '#e6a23c',
    },
    {
      title: 'Đơn đã hoàn thành',
      value: `${completedOrders} đơn`,
      description: 'Tổng đơn hoàn thành toàn hệ thống',
      icon: <LocalShippingIcon />,
      color: '#38a878',
    },
  ];

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '50vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography color="text.secondary">
          Đang tải dữ liệu thống kê từ hệ thống...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* HEADING */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={800}>
            Tổng quan cửa hàng
          </Typography>

          <Typography
            color="text.secondary"
            fontSize={13}
            sx={{ mt: 0.5 }}
          >
            Dữ liệu thống kê thực tế từ hệ thống Shop Meal
          </Typography>

          {lastUpdated && (
            <Typography
              color="text.secondary"
              fontSize={11}
              sx={{ mt: 0.5 }}
            >
              Cập nhật lần cuối: {lastUpdated.toLocaleTimeString('vi-VN')}
            </Typography>
          )}
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => {
            setLoading(true);
            void load();
          }}
        >
          Làm mới dữ liệu
        </Button>
      </Stack>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setLoading(true);
                void load();
              }}
            >
              Thử lại
            </Button>
          }
        >
          Không thể tải thống kê: {error}
        </Alert>
      )}

      {/* STATISTICS */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            xl: 'repeat(4, 1fr)',
          },
          gap: 2,
          mb: 2,
        }}
      >
        {stats.map((item) => (
          <Paper
            key={item.title}
            elevation={0}
            sx={{
              p: 2.2,
              border: '1px solid #e6e9ec',
              borderRadius: 2,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography fontSize={13} color="text.secondary">
                {item.title}
              </Typography>

              <Box sx={{ color: item.color }}>
                {item.icon}
              </Box>
            </Stack>

            <Typography
              variant="h5"
              fontWeight={800}
              sx={{ mt: 1.5 }}
            >
              {item.value}
            </Typography>

            <Typography
              fontSize={11}
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              {item.description}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* CHART + BEST SELLERS */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            lg: '2fr 1fr',
          },
          gap: 2,
          mb: 2,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 2.2,
            border: '1px solid #e6e9ec',
            borderRadius: 2,
            minWidth: 0,
          }}
        >
          <Typography fontWeight={700} fontSize={14} mb={2}>
            Doanh thu và đơn hàng theo giờ hôm nay
          </Typography>

          <RevenueChart data={hourlyStats} />
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: 2.2,
            border: '1px solid #e6e9ec',
            borderRadius: 2,
          }}
        >
          <Typography fontWeight={700} fontSize={14} mb={2.5}>
            Món bán chạy hôm nay
          </Typography>

          {bestSellers.length === 0 ? (
            <Typography color="text.secondary" fontSize={13}>
              Chưa có dữ liệu bán hàng hôm nay.
            </Typography>
          ) : (
            bestSellers.map((food, index) => {
              const maxQuantity = bestSellers[0].quantity;

              return (
                <Box key={food.productName} sx={{ mb: 2 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={1}
                    sx={{ mb: 0.7 }}
                  >
                    <Typography fontSize={12}>
                      {index + 1}. {food.productName}
                    </Typography>

                    <Typography
                      fontSize={12}
                      fontWeight={700}
                      whiteSpace="nowrap"
                    >
                      {food.quantity} phần
                    </Typography>
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={
                      maxQuantity > 0
                        ? (food.quantity / maxQuantity) * 100
                        : 0
                    }
                    sx={{
                      height: 6,
                      borderRadius: 5,
                      bgcolor: '#e8e9eb',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: '#ed8739',
                        borderRadius: 5,
                      },
                    }}
                  />

                  <Typography
                    fontSize={10}
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    {formatPrice(food.revenue)}
                  </Typography>
                </Box>
              );
            })
          )}
        </Paper>
      </Box>

      {/* RECENT ORDERS */}
      <Paper
        elevation={0}
        sx={{
          border: '1px solid #e6e9ec',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ p: 2 }}
        >
          <Typography fontSize={14} fontWeight={700}>
            Đơn hàng mới nhất hôm nay
          </Typography>

          <Button
            component={RouterLink}
            to="/admin/orders"
            size="small"
            sx={{ textTransform: 'none' }}
          >
            Xem tất cả
          </Button>
        </Stack>

        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 750 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f7f8fa' }}>
                <TableCell>Mã đơn</TableCell>
                <TableCell>Người nhận</TableCell>
                <TableCell>Thời gian</TableCell>
                <TableCell align="right">Tổng tiền</TableCell>
                <TableCell>Thanh toán</TableCell>
                <TableCell>Trạng thái</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell>
                    <Typography fontSize={12} fontWeight={700}>
                      #{order.orderCode}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography fontSize={12}>
                      {order.receiverName}
                    </Typography>

                    <Typography
                      fontSize={11}
                      color="text.secondary"
                    >
                      {order.phone}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography fontSize={12}>
                      {formatDateTime(order.createdAt)}
                    </Typography>
                  </TableCell>

                  <TableCell align="right">
                    <Typography fontSize={12} fontWeight={700}>
                      {formatPrice(order.totalAmount)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        order.paymentStatus === 'PAID'
                          ? 'Đã thanh toán'
                          : 'Chưa thanh toán'
                      }
                      color={
                        order.paymentStatus === 'PAID'
                          ? 'success'
                          : 'warning'
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <OrderStatusChip status={order.status} />
                  </TableCell>
                </TableRow>
              ))}

              {recentOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    Chưa có đơn hàng nào hôm nay.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
