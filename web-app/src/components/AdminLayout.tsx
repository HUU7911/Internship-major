import DashboardIcon from '@mui/icons-material/Dashboard';
import ArticleIcon from '@mui/icons-material/Article';
import CategoryIcon from '@mui/icons-material/Category';
import GroupIcon from '@mui/icons-material/Group';
import ImageIcon from '@mui/icons-material/Image';
import LunchDiningIcon from '@mui/icons-material/LunchDining';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import StorefrontIcon from '@mui/icons-material/Storefront';

import {
	Avatar,
	Box,
	Button,
	Divider,
	List,
	ListItemButton,
	ListItemIcon,
	ListItemText,
	Paper,
	Typography,
} from '@mui/material';

import {
	Link as RouterLink,
	Outlet,
	useLocation,
} from 'react-router-dom';

import { useAuth } from '../auth/AuthContext';
import AuthImage from './AuthImage';

const SIDEBAR_WIDTH = 250;

export default function AdminLayout() {
	const { isAdmin, isStaff, profile } = useAuth();
	const { pathname } = useLocation();

	// Thông tin tài khoản thực tế
	const displayName =
		[profile?.lastName, profile?.firstName]
			.filter(Boolean)
			.join(' ') ||
		profile?.username ||
		'Tài khoản';

	const roleLabel = isAdmin
		? 'Quản trị viên'
		: isStaff
			? 'Nhân viên'
			: 'Người dùng';

	const avatarFallback =
		(displayName.trim().charAt(0) || '?').toUpperCase();

	// Danh sách menu quản trị
	const menuItems = [
		{
			to: '/admin/dashboard',
			label: 'Tổng quan',
			icon: <DashboardIcon />,
		},
		{
			to: '/admin/orders',
			label: 'Đơn hàng',
			icon: <ReceiptLongIcon />,
		},
		{
			to: '/admin/products',
			label: 'Thực đơn & Món ăn',
			icon: <LunchDiningIcon />,
		},
		{
			to: '/admin/categories',
			label: 'Danh mục',
			icon: <CategoryIcon />,
		},
		{
			to: '/admin/banners',
			label: 'Banner',
			icon: <ImageIcon />,
		},
		...(isAdmin
			? [
				{
					to: '/admin/posts',
					label: 'Bài viết',
					icon: <ArticleIcon />,
				},
				{
					to: '/admin/users',
					label: 'Người dùng',
					icon: <GroupIcon />,
				},
			]
			: []),
	];

	const isActive = (path: string) =>
		pathname === path || pathname.startsWith(`${path}/`);

	return (
		<Box
			sx={{
				minHeight: '100vh',
				bgcolor: '#f5f7f6',
				display: 'flex',
			}}
		>
			{/* =================================
		  SIDEBAR - MENU QUẢN TRỊ
	  ================================= */}
			<Paper
				component="aside"
				elevation={0}
				square
				sx={{
					width: SIDEBAR_WIDTH,
					flexShrink: 0,
					bgcolor: '#f1f7f4',
					color: '#263b32',
					minHeight: '100vh',
					position: 'fixed',
					left: 0,
					top: 0,
					bottom: 0,
					zIndex: 1200,
					display: {
						xs: 'none',
						md: 'flex',
					},
					flexDirection: 'column',
					borderRight: '1px solid #dce9e1',
					overflowY: 'auto',
				}}
			>
				{/* Logo Shop Meal */}
				<Box
					component={RouterLink}
					to="/"
					sx={{
						height: 65,
						px: 2,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						bgcolor: '#ffffff',
						textDecoration: 'none',
					}}
				>
					<Box
						component="img"
						src="/shop-meal-logo.webp"
						alt="Shop Meal"
						sx={{
							width: '100%',
							maxWidth: 205,
							height: 48,
							objectFit: 'contain',
						}}
					/>
				</Box>

				<Divider sx={{ borderColor: '#dce9e1' }} />

				{/* Navigation */}
				<Box sx={{ px: 1.5, pt: 2.5, flex: 1 }}>
					<Typography
						sx={{
							color: '#82958a',
							fontSize: 11,
							fontWeight: 700,
							letterSpacing: 1.2,
							px: 1.5,
							mb: 1.5,
						}}
					>
						QUẢN LÝ CỬA HÀNG
					</Typography>

					<List disablePadding>
						{menuItems.map((item) => {
							const active = isActive(item.to);

							return (
								<ListItemButton
									key={item.to}
									component={RouterLink}
									to={item.to}
									selected={active}
									sx={{
										minHeight: 46,
										mb: 0.7,
										px: 1.5,
										borderRadius: 1.5,
										color: active ? '#176b50' : '#52675c',
										position: 'relative',
										transition: 'all 0.2s ease',

										'&:hover': {
											bgcolor: '#e2eee7',
											color: '#176b50',
										},

										'&.Mui-selected': {
											bgcolor: '#d8eadf',
											color: '#176b50',

											'&:hover': {
												bgcolor: '#cce3d5',
											},

											'&::before': {
												content: '""',
												position: 'absolute',
												left: 0,
												top: 9,
												bottom: 9,
												width: 4,
												bgcolor: '#ed8739',
												borderRadius: '0 4px 4px 0',
											},
										},
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 38,
											color: 'inherit',
										}}
									>
										{item.icon}
									</ListItemIcon>

									<ListItemText
										primary={item.label}
										primaryTypographyProps={{
											fontSize: 13,
											fontWeight: active ? 700 : 500,
										}}
									/>
								</ListItemButton>
							);
						})}
					</List>
				</Box>

				{/* Sidebar footer */}
				<Box sx={{ p: 2 }}>
					<Divider sx={{ mb: 2, borderColor: '#dce9e1' }} />

					<Typography
						sx={{
							color: '#82958a',
							fontSize: 11,
							textAlign: 'center',
						}}
					>
						Shop Meal Administration
					</Typography>
				</Box>
			</Paper>

			{/* =================================
		  MAIN CONTENT
	  ================================= */}
			<Box
				sx={{
					flex: 1,
					minWidth: 0,
					ml: {
						xs: 0,
						md: `${SIDEBAR_WIDTH}px`,
					},
				}}
			>
				{/* HEADER */}
				<Paper
					component="header"
					elevation={0}
					square
					sx={{
						height: 65,
						px: {
							xs: 2,
							md: 3,
						},
						bgcolor: '#ffffff',
						borderBottom: '1px solid #e8ebee',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						position: 'sticky',
						top: 0,
						zIndex: 1100,
					}}
				>
					{/* Mobile logo */}
					<Box
						component={RouterLink}
						to="/"
						sx={{
							display: {
								xs: 'flex',
								md: 'none',
							},
							alignItems: 'center',
						}}
					>
						<Box
							component="img"
							src="/shop-meal-logo.webp"
							alt="Shop Meal"
							sx={{
								width: 125,
								height: 42,
								objectFit: 'contain',
							}}
						/>
					</Box>

					{/* Header title */}
					<Box
						sx={{
							display: {
								xs: 'none',
								md: 'block',
							},
						}}
					>
						<Typography fontWeight={700} fontSize={15}>
							Quản trị cửa hàng
						</Typography>

						<Typography
							fontSize={11}
							color="text.secondary"
						>
							Hệ thống quản lý Shop Meal
						</Typography>
					</Box>

					{/* Header right */}
					<Box
						sx={{
							display: 'flex',
							alignItems: 'center',
							gap: {
								xs: 1,
								md: 2,
							},
						}}
					>
						<Button
							component={RouterLink}
							to="/"
							startIcon={<StorefrontIcon />}
							variant="outlined"
							size="small"
							sx={{
								textTransform: 'none',
								borderColor: '#dce9e1',
								color: '#176b50',
								whiteSpace: 'nowrap',
								'&:hover': {
									bgcolor: '#f1f7f4',
									borderColor: '#176b50',
								},
								display: {
									xs: 'none',
									sm: 'inline-flex',
								},
							}}
						>
							Về trang bán hàng
						</Button>

						{/* Profile link */}
						<Box
							component={RouterLink}
							to="/profile"
							aria-label="Xem hồ sơ tài khoản"
							sx={{
								display: 'flex',
								alignItems: 'center',
								gap: 1.2,
								px: 1.2,
								py: 0.7,
								borderRadius: 2,
								textDecoration: 'none',
								color: 'inherit',
								cursor: 'pointer',
								transition: 'background-color 0.2s',

								'&:hover': {
									bgcolor: '#f1f7f4',
								},
							}}
						>
							<Avatar
								sx={{
									width: 42,
									height: 42,
									bgcolor: '#176b50',
									border: '2px solid #dce9e1',
									fontSize: 17,
									fontWeight: 700,
									overflow: 'hidden',
								}}
							>
								{profile?.avatar ? (
									<AuthImage
										src={profile.avatar}
										alt={displayName}
										width="100%"
										height="100%"
										priority
									/>
								) : (
									avatarFallback
								)}
							</Avatar>

							<Box
								sx={{
									display: {
										xs: 'none',
										sm: 'block',
									},
									minWidth: 0,
								}}
							>
								<Typography
									fontSize={12}
									fontWeight={700}
									noWrap
									sx={{ maxWidth: 190 }}
								>
									{displayName}
								</Typography>

								<Typography
									fontSize={10}
									color="text.secondary"
								>
									{roleLabel}
								</Typography>
							</Box>
						</Box>
					</Box>
				</Paper>

				{/* PAGE CONTENT */}
				<Box
					component="main"
					sx={{
						p: {
							xs: 2,
							sm: 2.5,
							lg: 3,
						},
						minHeight: 'calc(100vh - 65px)',
					}}
				>
					<Outlet />
				</Box>
			</Box>
		</Box>
	);
}
