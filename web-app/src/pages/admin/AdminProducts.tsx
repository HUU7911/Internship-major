
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import {
	Alert,
	Box,
	Button,
	Chip,
	Divider,
	FormControl,
	IconButton,
	InputLabel,
	MenuItem,
	Pagination,
	Paper,
	Select,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	TextField,
	Typography,
} from '@mui/material';

import { FormEvent, useCallback, useEffect, useState } from 'react';

import { getErrorCode, getErrorMessage } from '../../api/client';
import { productApi } from '../../api/services';
import type {
	Category,
	PageResponse,
	Product,
	ProductType,
} from '../../api/types';

import { useAuth } from '../../auth/AuthContext';
import AuthImage, { fetchImageFile } from '../../components/AuthImage';
import { useNotify } from '../../context/NotifyContext';
import {
	formatPriceRange,
	getSizeOptions,
	PRODUCT_TYPE_LABEL,
} from '../../utils/format';

interface VariantRow {
	size: string;
	price: string;
}

const emptyVariant = (): VariantRow => ({
	size: '',
	price: '',
});

const emptyForm = {
	name: '',
	type: 'FOOD' as ProductType,
	position: '',
	timeWork: '',
	categories: [] as string[],
};

function FoodForm({
	product,
	onClose,
	onSaved,
}: {
	product: Product | null;
	onClose: () => void;
	onSaved: () => void;
}) {
	const notify = useNotify();
	const { token } = useAuth();

	const [form, setForm] = useState(emptyForm);
	const [variants, setVariants] = useState<VariantRow[]>([
		emptyVariant(),
	]);
	const [file, setFile] = useState<File | null>(null);
	const [categories, setCategories] = useState<Category[]>([]);
	const [error, setError] = useState('');
	const [busy, setBusy] = useState(false);

	const editing = !!product;

	useEffect(() => {
		productApi.categories()
			.then(setCategories)
			.catch(() => undefined);

		setError('');
		setFile(null);

		setForm(
			product
				? {
					name: product.name,
					type: product.type,
					position: product.position ?? '',
					timeWork: product.timeWork ?? '',
					categories:
						product.categories?.map((c) => c.name) ?? [],
				}
				: emptyForm,
		);

		const existing = product
			? getSizeOptions(product)
			: [];

		setVariants(
			existing.length
				? existing.map((o) => ({
					size: o.size,
					price: String(o.price),
				}))
				: [emptyVariant()],
		);
	}, [product]);

	const updateVariant = (
		index: number,
		patch: Partial<VariantRow>,
	) => {
		setVariants((rows) =>
			rows.map((r, i) =>
				i === index ? { ...r, ...patch } : r,
			),
		);
	};

	const addVariant = () => {
		setVariants((rows) => [...rows, emptyVariant()]);
	};

	const removeVariant = (index: number) => {
		setVariants((rows) =>
			rows.filter((_, i) => i !== index),
		);
	};

	const submit = async (e: FormEvent) => {
		e.preventDefault();

		if (!editing && !file) {
			setError('Hãy chọn ảnh món ăn.');
			return;
		}

		if (!form.name.trim()) {
			setError('Tên món ăn không được để trống.');
			return;
		}

		const rows = variants.map((v) => ({
			size: v.size.trim(),
			price: v.price.trim(),
		}));

		if (rows.length === 0) {
			setError('Hãy thêm ít nhất một size và giá.');
			return;
		}

		if (rows.some((r) => !r.size)) {
			setError('Tên size không được để trống.');
			return;
		}

		if (
			rows.some(
				(r) =>
					r.price === '' ||
					!Number.isFinite(Number(r.price)) ||
					Number(r.price) < 0,
			)
		) {
			setError('Giá của mỗi size phải là số không âm.');
			return;
		}

		if (
			new Set(rows.map((r) => r.size.toLowerCase())).size !==
			rows.length
		) {
			setError('Các size không được trùng tên.');
			return;
		}

		setBusy(true);
		setError('');

		try {
			const payload = {
				name: form.name.trim(),
				size: rows.map((r) => r.size),
				price: rows.map((r) => Number(r.price)),
				type: form.type,
				position: form.position.trim() || undefined,
				timeWork: form.timeWork.trim() || undefined,
				categories: form.categories,
			};

			if (product) {
				let image = file;

				if (!image) {
					const current = product.images?.[0];

					if (!current) {
						setError(
							'Món này chưa có ảnh, hãy chọn một ảnh mới.',
						);
						return;
					}

					try {
						image = await fetchImageFile(current, token);
					} catch {
						setError(
							'Không tải được ảnh hiện tại. Hãy chọn ảnh mới để lưu.',
						);
						return;
					}
				}

				await productApi.updateFood(
					product.id,
					payload,
					image,
				);

				notify('Đã cập nhật món.');
			} else {
				await productApi.createFood(
					payload,
					file as File,
				);

				notify('Đã thêm món mới.');
			}

			onSaved();
			onClose();
		} catch (err) {
			setError(
				getErrorCode(err) === 1004
					? 'Đã có món trùng tên này.'
					: getErrorMessage(err),
			);
		} finally {
			setBusy(false);
		}
	};

	return (
		<Paper
			component="section"
			variant="outlined"
			sx={{
				mt: 3,
				p: {
					xs: 2,
					md: 3,
				},
				borderRadius: 2,
				borderColor: '#b9dcca',
				bgcolor: '#ffffff',
				scrollMarginTop: 90,
			}}
		>
			<Stack
				direction={{ xs: 'column', sm: 'row' }}
				alignItems={{ xs: 'flex-start', sm: 'center' }}
				justifyContent="space-between"
				spacing={1}
				sx={{ mb: 2 }}
			>
				<Box>
					<Typography
						variant="h6"
						fontWeight={700}
						color="#176b50"
					>
						{editing ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}
					</Typography>

					<Typography
						variant="body2"
						color="text.secondary"
					>
						{editing
							? 'Cập nhật thông tin món ăn trong thực đơn.'
							: 'Nhập thông tin để thêm món ăn vào thực đơn cửa hàng.'}
					</Typography>
				</Box>

				<Button
					color="inherit"
					onClick={onClose}
					disabled={busy}
				>
					Đóng biểu mẫu
				</Button>
			</Stack>

			<Divider sx={{ mb: 3 }} />

			<form onSubmit={submit}>
				<Stack spacing={2.5}>
					{error && (
						<Alert severity="error">
							{error}
						</Alert>
					)}

					{/* Tên món */}
					<TextField
						label="Tên món ăn"
						placeholder="Ví dụ: Cơm tấm sườn bì chả"
						value={form.name}
						onChange={(e) =>
							setForm({
								...form,
								name: e.target.value,
							})
						}
						required
						fullWidth
					/>

					{/* Size và giá */}
					<Box>
						<Typography
							variant="subtitle2"
							fontWeight={700}
							sx={{ mb: 1.5 }}
						>
							Kích thước và giá bán
						</Typography>

						<Stack spacing={1.5}>
							{variants.map((v, i) => (
								<Stack
									key={i}
									direction={{ xs: 'column', sm: 'row' }}
									spacing={1.5}
									alignItems="center"
								>
									<TextField
										label="Size"
										size="small"
										value={v.size}
										onChange={(e) =>
											updateVariant(i, {
												size: e.target.value,
											})
										}
										placeholder="S, M, L..."
										required
										fullWidth
									/>

									<TextField
										label="Giá bán (₫)"
										size="small"
										type="number"
										value={v.price}
										onChange={(e) =>
											updateVariant(i, {
												price: e.target.value,
											})
										}
										required
										slotProps={{
											htmlInput: { min: 0 },
										}}
										fullWidth
									/>

									<IconButton
										aria-label="Xóa size"
										color="error"
										onClick={() => removeVariant(i)}
										disabled={variants.length <= 1}
									>
										<RemoveCircleOutlineIcon />
									</IconButton>
								</Stack>
							))}

							<Box>
								<Button
									size="small"
									startIcon={<AddIcon />}
									onClick={addVariant}
									sx={{
										color: '#176b50',
										textTransform: 'none',
									}}
								>
									Thêm size và giá
								</Button>
							</Box>
						</Stack>
					</Box>

					<Divider />

					{/* Loại và danh mục */}
					<Box
						sx={{
							display: 'grid',
							gridTemplateColumns: {
								xs: '1fr',
								sm: '1fr 1fr',
							},
							gap: 2,
						}}
					>
						<FormControl size="small" fullWidth>
							<InputLabel id="product-type-label">
								Loại món
							</InputLabel>

							<Select
								labelId="product-type-label"
								label="Loại món"
								value={form.type}
								onChange={(e) =>
									setForm({
										...form,
										type: e.target.value as ProductType,
									})
								}
							>
								<MenuItem value="FOOD">
									{PRODUCT_TYPE_LABEL.FOOD}
								</MenuItem>

								<MenuItem value="DRINK">
									{PRODUCT_TYPE_LABEL.DRINK}
								</MenuItem>
							</Select>
						</FormControl>

						<FormControl size="small" fullWidth>
							<InputLabel id="product-category-label">
								Danh mục
							</InputLabel>

							<Select
								labelId="product-category-label"
								label="Danh mục"
								multiple
								value={form.categories}
								onChange={(e) =>
									setForm({
										...form,
										categories: e.target.value as string[],
									})
								}
								renderValue={(values) => (
									<Box
										sx={{
											display: 'flex',
											gap: 0.5,
											flexWrap: 'wrap',
										}}
									>
										{values.map((x) => (
											<Chip
												key={x}
												size="small"
												label={x}
											/>
										))}
									</Box>
								)}
							>
								{categories.map((c) => (
									<MenuItem
										key={c.name}
										value={c.name}
									>
										{c.name}
									</MenuItem>
								))}
							</Select>
						</FormControl>
					</Box>

					{/* Giờ bán và vị trí */}
					<Box
						sx={{
							display: 'grid',
							gridTemplateColumns: {
								xs: '1fr',
								sm: '1fr 1fr',
							},
							gap: 2,
						}}
					>
						<TextField
							label="Giờ bán"
							placeholder="Ví dụ: 07:00 - 21:00"
							value={form.timeWork}
							onChange={(e) =>
								setForm({
									...form,
									timeWork: e.target.value,
								})
							}
							fullWidth
						/>

						<TextField
							label="Vị trí / quầy"
							placeholder="Ví dụ: Quầy đồ ăn chính"
							value={form.position}
							onChange={(e) =>
								setForm({
									...form,
									position: e.target.value,
								})
							}
							fullWidth
						/>
					</Box>

					{/* Ảnh món ăn */}
					<Box>
						<Typography
							variant="subtitle2"
							fontWeight={700}
							sx={{ mb: 1 }}
						>
							Hình ảnh món ăn
						</Typography>

						<Button
							variant="outlined"
							component="label"
							startIcon={<AddIcon />}
							sx={{
								borderColor: '#b9dcca',
								color: '#176b50',
								textTransform: 'none',
							}}
						>
							{file
								? file.name
								: editing
									? 'Chọn ảnh mới (không bắt buộc)'
									: 'Chọn ảnh món ăn'}

							<input
								type="file"
								accept="image/*"
								hidden
								onChange={(e) =>
									setFile(e.target.files?.[0] ?? null)
								}
							/>
						</Button>

						{file && (
							<Typography
								variant="caption"
								color="text.secondary"
								sx={{ display: 'block', mt: 1 }}
							>
								Ảnh đã chọn: {file.name}
							</Typography>
						)}
					</Box>

					<Divider />

					{/* Actions */}
					<Stack
						direction={{ xs: 'column-reverse', sm: 'row' }}
						justifyContent="flex-end"
						spacing={1.5}
					>
						<Button
							variant="outlined"
							color="inherit"
							onClick={onClose}
							disabled={busy}
						>
							Hủy
						</Button>

						<Button
							type="submit"
							variant="contained"
							disabled={busy}
							startIcon={<AddIcon />}
							sx={{
								bgcolor: '#176b50',
								'&:hover': {
									bgcolor: '#12543e',
								},
							}}
						>
							{busy
								? 'Đang lưu...'
								: editing
									? 'Lưu thay đổi'
									: 'Thêm món ăn'}
						</Button>
					</Stack>
				</Stack>
			</form>
		</Paper>
	);
}

export default function AdminProducts() {
	const notify = useNotify();

	const [page, setPage] = useState(1);
	const [data, setData] =
		useState<PageResponse<Product> | null>(null);

	const [error, setError] = useState('');
	const [formOpen, setFormOpen] = useState(false);
	const [editing, setEditing] = useState<Product | null>(null);
	const [toDelete, setToDelete] = useState<Product | null>(null);
	const [deleting, setDeleting] = useState(false);

	const load = useCallback(async () => {
		try {
			setError('');
			setData(await productApi.list(page, 10));
		} catch (e) {
			setError(getErrorMessage(e));
		}
	}, [page]);

	useEffect(() => {
		void load();
	}, [load]);

	const openAddForm = () => {
		setEditing(null);
		setFormOpen(true);
	};

	const openEditForm = (product: Product) => {
		setEditing(product);
		setFormOpen(true);
	};

	const closeForm = () => {
		setFormOpen(false);
		setEditing(null);
	};

	const handleSaved = async () => {
		await load();
	};

	const remove = async () => {
		if (!toDelete) return;

		setDeleting(true);

		try {
			await productApi.deleteFood(toDelete.id);

			notify('Đã xóa món.');
			setToDelete(null);

			await load();
		} catch (e) {
			notify(getErrorMessage(e), 'error');
		} finally {
			setDeleting(false);
		}
	};

	return (
		<Box>
			{/* PAGE HEADER */}
			<Stack
				direction={{ xs: 'column', sm: 'row' }}
				justifyContent="space-between"
				alignItems={{ xs: 'flex-start', sm: 'center' }}
				spacing={2}
				sx={{ mb: 2.5 }}
			>
				<Box>
					<Typography
						variant="h5"
						fontWeight={800}
					>
						Thực đơn & Món ăn
					</Typography>

					<Typography
						color="text.secondary"
						variant="body2"
						sx={{ mt: 0.5 }}
					>
						Quản lý các món ăn và đồ uống của cửa hàng.
					</Typography>
				</Box>

				<Button
					variant="contained"
					startIcon={<AddIcon />}
					onClick={openAddForm}
					sx={{
						bgcolor: '#176b50',
						textTransform: 'none',
						'&:hover': {
							bgcolor: '#12543e',
						},
					}}
				>
					Thêm món
				</Button>
			</Stack>

			{error && (
				<Alert severity="error" sx={{ mb: 2 }}>
					{error}
				</Alert>
			)}

			{/* PRODUCT LIST */}
			<Paper
				variant="outlined"
				sx={{
					borderRadius: 2,
					overflow: 'hidden',
				}}
			>
				<TableContainer sx={{ overflowX: 'auto' }}>
					<Table size="small" sx={{ minWidth: 800 }}>
						<TableHead>
							<TableRow
								sx={{
									bgcolor: '#f1f7f4',
									'& th': {
										fontWeight: 700,
										color: '#385b49',
										whiteSpace: 'nowrap',
									},
								}}
							>
								<TableCell>Ảnh</TableCell>
								<TableCell>Tên món</TableCell>
								<TableCell>Loại</TableCell>
								<TableCell>Danh mục</TableCell>
								<TableCell>Size</TableCell>
								<TableCell align="right">Giá</TableCell>
								<TableCell align="right">
									Thao tác
								</TableCell>
							</TableRow>
						</TableHead>

						<TableBody>
							{data?.data.map((p) => (
								<TableRow key={p.id} hover>
									<TableCell>
										<AuthImage
											src={p.images?.[0]}
											alt={p.name}
											sx={{
												width: 52,
												height: 52,
												borderRadius: 1.5,
												objectFit: 'cover',
											}}
										/>
									</TableCell>

									<TableCell>
										<Typography
											fontSize={13}
											fontWeight={600}
										>
											{p.name}
										</Typography>
									</TableCell>

									<TableCell>
										{PRODUCT_TYPE_LABEL[p.type] ?? p.type}
									</TableCell>

									<TableCell>
										{p.categories
											?.map((c) => c.name)
											.join(', ') || '—'}
									</TableCell>

									<TableCell>
										<Stack
											direction="row"
											spacing={0.5}
											flexWrap="wrap"
											useFlexGap
										>
											{getSizeOptions(p).map((o, i) => (
												<Chip
													key={`${o.size}-${i}`}
													size="small"
													variant="outlined"
													label={o.size || '—'}
												/>
											))}
										</Stack>
									</TableCell>

									<TableCell align="right">
										<Typography
											fontSize={12}
											fontWeight={600}
											whiteSpace="nowrap"
										>
											{formatPriceRange(getSizeOptions(p))}
										</Typography>
									</TableCell>

									<TableCell align="right">
										<IconButton
											aria-label="Sửa món"
											color="primary"
											onClick={() => openEditForm(p)}
										>
											<EditOutlinedIcon />
										</IconButton>

										<IconButton
											aria-label="Xóa món"
											color="error"
											onClick={() => setToDelete(p)}
										>
											<DeleteOutlineIcon />
										</IconButton>
									</TableCell>
								</TableRow>
							))}

							{data && data.data.length === 0 && (
								<TableRow>
									<TableCell
										colSpan={7}
										align="center"
										sx={{ py: 5 }}
									>
										<Typography color="text.secondary">
											Chưa có món ăn nào trong thực đơn.
										</Typography>

										<Button
											startIcon={<AddIcon />}
											onClick={openAddForm}
											sx={{
												mt: 1,
												color: '#176b50',
											}}
										>
											Thêm món đầu tiên
										</Button>
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</TableContainer>
			</Paper>

			{/* PAGINATION */}
			{data && data.totalPage > 1 && (
				<Stack alignItems="center" sx={{ mt: 2 }}>
					<Pagination
						count={data.totalPage}
						page={page}
						color="primary"
						onChange={(_, value) => setPage(value)}
					/>
				</Stack>
			)}

			{/* INLINE FORM - BELOW PRODUCT LIST */}
			{formOpen && (
				<FoodForm
					key={editing?.id ?? 'new-product'}
					product={editing}
					onClose={closeForm}
					onSaved={handleSaved}
				/>
			)}

			{/* DELETE CONFIRMATION */}
			{toDelete && (
				<Box
					sx={{
						position: 'fixed',
						inset: 0,
						zIndex: 1400,
						bgcolor: 'rgba(0,0,0,0.35)',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						p: 2,
					}}
				>
					<Paper
						sx={{
							width: '100%',
							maxWidth: 420,
							p: 3,
							borderRadius: 2,
						}}
					>
						<Typography
							variant="h6"
							fontWeight={700}
							sx={{ mb: 1 }}
						>
							Xóa món ăn?
						</Typography>

						<Typography
							variant="body2"
							color="text.secondary"
							sx={{ mb: 3 }}
						>
							Bạn có chắc muốn xóa "{toDelete.name}"?
							Món sẽ biến mất khỏi thực đơn và kết quả tìm kiếm.
						</Typography>

						<Stack
							direction="row"
							justifyContent="flex-end"
							spacing={1}
						>
							<Button
								onClick={() => setToDelete(null)}
								disabled={deleting}
							>
								Giữ lại
							</Button>

							<Button
								color="error"
								variant="contained"
								onClick={remove}
								disabled={deleting}
							>
								{deleting ? 'Đang xóa...' : 'Xóa món'}
							</Button>
						</Stack>
					</Paper>
				</Box>
			)}
		</Box>
	);
}
