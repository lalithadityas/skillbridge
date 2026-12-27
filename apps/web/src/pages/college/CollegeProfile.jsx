import { useEffect, useState } from 'react';
import { Building2, Edit3, Globe, Mail, MapPin, Phone, Save, X, ShieldCheck } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useCollegeProfile } from '@/hooks/useData';
import { collegeApi } from '@/api';
import { queryKeys } from '@/utils/constants';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import PageQueryState from '@/components/shared/PageQueryState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';

export default function CollegeProfile() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { updateUser } = useAuth();
  const { data: collegeProfile, isLoading, isError, error, refetch } = useCollegeProfile();

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: '',
    address: '',
    website: '',
    contactEmail: '',
    contactPhone: '',
  });

  useEffect(() => {
    if (!collegeProfile) return;
    setForm({
      name: collegeProfile.name || '',
      address: collegeProfile.address || '',
      website: collegeProfile.website || '',
      contactEmail: collegeProfile.contactEmail || '',
      contactPhone: collegeProfile.contactPhone || '',
    });
  }, [collegeProfile]);

  const handleSave = async () => {
    if (!form.name.trim()) {
      setErrors({ name: 'College name is required' });
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const updated = await collegeApi.updateProfile({
        name: form.name.trim(),
        address: form.address.trim() || null,
        website: form.website.trim() || null,
        contactEmail: form.contactEmail.trim() || null,
        contactPhone: form.contactPhone.trim() || null,
      });
      updateUser({ name: updated.name });
      await queryClient.invalidateQueries({ queryKey: queryKeys.college.profile });
      toast.success('College profile updated successfully.');
      setEditOpen(false);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message || 'Failed to update college profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
      {collegeProfile && (
        <div>
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">College Institutional Profile</h1>
              <p className="text-sm text-slate-600 mt-1">
                Manage placement cell contact channels and view platform verification status
              </p>
            </div>
            <Button variant="primary" icon={Edit3} onClick={() => setEditOpen(true)}>
              Edit Profile
            </Button>
          </div>

          <Card className="mb-6">
            <CardBody>
              <div className="flex items-start gap-5 flex-wrap">
                <div className="w-20 h-20 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center flex-shrink-0">
                  <Building2 size={32} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-2xl font-extrabold text-slate-900">{collegeProfile.name}</h2>
                    <VerificationBadge status={collegeProfile.verificationStatus} />
                  </div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <Badge variant="primary">Academic Institution</Badge>
                    <Badge variant="gray">Placement Cell</Badge>
                  </div>
                  {collegeProfile.address && (
                    <p className="text-sm text-slate-600 mt-3">{collegeProfile.address}</p>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardBody>
                <h3 className="card-title mb-5">Contact Information</h3>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <Mail size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">OFFICIAL EMAIL</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {collegeProfile.contactEmail || 'Not specified'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">CONTACT PHONE</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {collegeProfile.contactPhone || 'Not specified'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Globe size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">WEBSITE</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {collegeProfile.website ? (
                          <a href={collegeProfile.website} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                            {collegeProfile.website}
                          </a>
                        ) : (
                          'Not specified'
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">CAMPUS ADDRESS</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {collegeProfile.address || 'Not specified'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck size={18} className="text-indigo-600" />
                  <h3 className="card-title">Institutional Verification</h3>
                </div>
                <div className="mb-4">
                  <VerificationBadge status={collegeProfile.verificationStatus} />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Verification status is managed by a SkillBridge Platform Administrator. Once verified, your institution appears as a verified campus partner across student registrations.
                </p>
              </CardBody>
            </Card>
          </div>

          <Modal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            title="Edit College Profile"
            size="lg"
            footer={
              <>
                <Button variant="ghost" icon={X} onClick={() => setEditOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" icon={Save} loading={saving} onClick={handleSave}>
                  Save Changes
                </Button>
              </>
            }
          >
            <Input
              label="College Name"
              name="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Contact Email"
                name="contactEmail"
                type="email"
                placeholder="placements@college.edu"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                error={errors.contactEmail}
              />
              <Input
                label="Contact Phone"
                name="contactPhone"
                placeholder="+91 44 1234 5678"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                error={errors.contactPhone}
              />
            </div>
            <Input
              label="Website URL"
              name="website"
              placeholder="https://college.edu"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              error={errors.website}
            />
            <Input
              label="Campus Address"
              name="address"
              type="textarea"
              placeholder="City, State, Postal Code"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              error={errors.address}
            />
          </Modal>
        </div>
      )}
    </PageQueryState>
  );
}
