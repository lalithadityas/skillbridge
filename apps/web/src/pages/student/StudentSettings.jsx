import { User, LogOut, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

export default function StudentSettings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Account Settings</h1>
        <p className="text-sm text-slate-600 mt-1">
          Inspect your active session details and manage account access
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardBody>
            <div className="flex items-center gap-2 mb-5">
              <User size={18} className="text-indigo-600" />
              <h3 className="card-title">Session Identity</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Email</span>
                <span className="font-semibold text-slate-900">{user?.email || '—'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Role</span>
                <Badge variant="primary">STUDENT</Badge>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Account Status</span>
                <Badge variant={user?.isActive !== false ? 'success' : 'error'}>
                  {user?.isActive !== false ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
            <div className="mt-5">
              <Button variant="outline" size="sm" onClick={() => navigate('/student/profile')}>
                Edit Academic Profile
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center gap-2 mb-4">
              <Shield size={18} className="text-indigo-600" />
              <h3 className="card-title">Session Management</h3>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              SkillBridge uses stateless JWT authentication stored in your browser session. Signing out clears your active token.
            </p>
            <Button variant="danger" icon={LogOut} onClick={handleLogout}>
              Sign Out
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
