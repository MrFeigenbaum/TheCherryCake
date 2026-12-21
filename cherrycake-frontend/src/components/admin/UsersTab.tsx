import { useState } from 'react';
import type { FormEvent } from 'react';

import { adminApi, type UserRole } from '../../api/admin';
import type { TranslateFn } from '../../i18n/useTranslation';
import { ROLES, type Role } from '../../utils/auth';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { errorText, roleLabel } from './adminUtils';

type UsersTabProps = {
  t: TranslateFn;
  users: UserRole[];
  canEdit: boolean;
  selfEmail: string | null;
  onChanged: () => void;
  onFlash: (message: string) => void;
};

export default function UsersTab({
  t,
  users,
  canEdit,
  selfEmail,
  onChanged,
  onFlash,
}: UsersTabProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('STAFF');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const grantable = ROLES.filter((item) => item !== 'CUSTOMER');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError(t('admin.errorEmail', 'Enter a valid email address.'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await adminApi.setUserRole(value, role);
      onFlash(t('admin.roleSaved', '{email} is now {role}.', { email: value, role: roleLabel(t, role) }));
      setEmail('');
      onChanged();
    } catch (err) {
      setError(errorText(err, t('common.error', 'Something went wrong. Please try again.')));
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (user: UserRole) => {
    if (
      !window.confirm(
        t('admin.confirmRevoke', 'Remove the role of {email}? They become a regular customer.', {
          email: user.email,
        }),
      )
    ) {
      return;
    }
    setBusy(true);
    setError('');
    try {
      await adminApi.deleteUserRole(user.email);
      onFlash(t('admin.roleRevoked', 'Role of {email} removed.', { email: user.email }));
      onChanged();
    } catch (err) {
      setError(errorText(err, t('common.error', 'Something went wrong. Please try again.')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-card">
      <h2>{t('admin.usersTitle', 'Users and roles')}</h2>
      <p className="admin-muted">
        {t(
          'admin.usersHint',
          'Anyone signs in with an email code. ADMIN manages everything, STAFF changes prices and stock, VIEWER only reads. Emails without a role are regular customers. Bootstrap administrators come from the ADMIN_EMAILS setting of the server.',
        )}
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table" data-testid="admin-users-table">
          <thead>
            <tr>
              <th scope="col">{t('admin.colEmail', 'Email')}</th>
              <th scope="col">{t('admin.colRole', 'Role')}</th>
              <th scope="col">{t('admin.colGrantedBy', 'Granted by')}</th>
              {canEdit && <th scope="col">{t('admin.colActions', 'Actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan={canEdit ? 4 : 3} className="admin-muted">
                  {t('admin.noUsers', 'No roles assigned yet.')}
                </td>
              </tr>
            )}
            {users.map((user) => (
              <tr key={user.email}>
                <td>
                  {user.email}
                  {user.email === selfEmail && <span className="admin-muted"> · {t('admin.you', 'you')}</span>}
                </td>
                <td>
                  <Badge variant={user.role === 'ADMIN' ? 'success' : user.role === 'STAFF' ? 'warning' : 'neutral'}>
                    {roleLabel(t, user.role)}
                  </Badge>
                  {user.bootstrap && (
                    <span className="admin-muted"> · {t('admin.bootstrap', 'from ADMIN_EMAILS')}</span>
                  )}
                </td>
                <td className="admin-muted">{user.grantedBy ?? '-'}</td>
                {canEdit && (
                  <td className="admin-actions">
                    <button
                      type="button"
                      className="admin-link admin-link--danger"
                      disabled={busy || user.bootstrap || user.email === selfEmail}
                      onClick={() => revoke(user)}
                    >
                      {t('admin.revoke', 'Remove role')}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canEdit && (
        <form className="admin-form" onSubmit={submit}>
          <h3>{t('admin.grantRole', 'Grant a role')}</h3>
          <Input
            id="admin-user-email"
            label={t('admin.colEmail', 'Email')}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="staff@example.com"
            required
          />
          <Select
            id="admin-user-role"
            label={t('admin.colRole', 'Role')}
            options={grantable.map((item) => ({ value: item, label: roleLabel(t, item) }))}
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
          />
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="admin-form-actions">
            <Button type="submit" loading={busy} loadingLabel={t('common.loading', 'Loading...')}>
              {t('common.save', 'Save')}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
