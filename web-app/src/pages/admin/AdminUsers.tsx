
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Chip,
  Divider,
} from '@mui/material';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { getErrorCode, getErrorMessage } from '../../api/client';
import { userApi } from '../../api/services';
import type { User } from '../../api/types';
import { useNotify } from '../../context/NotifyContext';

const empty = {
  username: '',
  password: '',
  firstName: '',
  lastName: '',
  email: '',
  birthday: '',
};

export default function AdminUsers() {
  const notify = useNotify();

  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      setUsers(await userApi.list());
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const set = (key: keyof typeof empty) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        [key]: e.target.value,
      }));
    };

  const openCreateForm = () => {
    setForm(empty);
    setFormError('');
    setShowForm(true);
  };

  const closeCreateForm = () => {
    setShowForm(false);
    setForm(empty);
    setFormError('');
  };

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      await userApi.createStaff({
        ...form,
        birthday: form.birthday || null,
      });

      notify('Đã tạo tài khoản nhân viên.');

      setForm(empty);
      setShowForm(false);

      await load();
    } catch (err) {
      // identity-service: 1004 = USER_EXIST
      setFormError(
        getErrorCode(err) === 1004
          ? 'Tên đăng nhập đã tồn tại.'
          : getErrorMessage(err),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Người dùng
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Quản lý tài khoản và nhân viên của cửa hàng
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={openCreateForm}
          disabled={showForm}
        >
          Tạo nhân viên
        </Button>
      </Stack>

      {/* Error tải danh sách */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Danh sách người dùng */}
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Tên đăng nhập</TableCell>
              <TableCell>Họ tên</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Vai trò</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id} hover>
                <TableCell>{u.username}</TableCell>

                <TableCell>
                  {[u.lastName, u.firstName].filter(Boolean).join(' ')}
                </TableCell>

                <TableCell>{u.email}</TableCell>

                <TableCell>
                  {u.roles?.map((r) => (
                    <Chip
                      key={r.name}
                      size="small"
                      label={r.name}
                      sx={{ mr: 0.5 }}
                    />
                  ))}
                </TableCell>
              </TableRow>
            ))}

            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  Chưa có người dùng.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Form tạo nhân viên hiển thị bên dưới danh sách */}
      {showForm && (
        <Paper
          variant="outlined"
          sx={{
            mt: 3,
            p: { xs: 2, md: 3 },
            borderRadius: 2,
          }}
        >
          <Box component="form" onSubmit={create}>
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Tạo tài khoản nhân viên
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Nhập thông tin để tạo tài khoản nhân viên mới.
                </Typography>
              </Box>

              <Divider />

              {formError && (
                <Alert severity="error">
                  {formError}
                </Alert>
              )}

              {/* Họ tên */}
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
              >
                <TextField
                  fullWidth
                  label="Họ"
                  value={form.lastName}
                  onChange={set('lastName')}
                  required
                />

                <TextField
                  fullWidth
                  label="Tên"
                  value={form.firstName}
                  onChange={set('firstName')}
                  required
                />
              </Stack>

              {/* Tài khoản */}
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
              >
                <TextField
                  fullWidth
                  label="Tên đăng nhập"
                  value={form.username}
                  onChange={set('username')}
                  required
                />

                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  required
                />
              </Stack>

              {/* Mật khẩu và ngày sinh */}
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
              >
                <TextField
                  fullWidth
                  label="Mật khẩu"
                  type="password"
                  value={form.password}
                  onChange={set('password')}
                  required
                />

                <TextField
                  fullWidth
                  label="Ngày sinh"
                  type="date"
                  value={form.birthday}
                  onChange={set('birthday')}
                  slotProps={{
                    inputLabel: {
                      shrink: true,
                    },
                  }}
                />
              </Stack>

              <Divider />

              {/* Actions */}
              <Stack
                direction="row"
                justifyContent="flex-end"
                spacing={1.5}
              >
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={closeCreateForm}
                  disabled={submitting}
                >
                  Huỷ
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<PersonAddIcon />}
                  disabled={submitting}
                >
                  {submitting ? 'Đang tạo...' : 'Tạo tài khoản'}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Paper>
      )}
    </Box>
  );
}
