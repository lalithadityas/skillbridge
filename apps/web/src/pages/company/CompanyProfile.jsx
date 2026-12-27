import { useState, useEffect } from 'react';
import { Mail, Phone, Globe, MapPin, Edit3, Save, X, Building2, ShieldCheck } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useCompanyProfile } from '@/hooks/useData';
import { companyApi } from '@/api';
import { queryKeys } from '@/utils/constants';
import { useAuth } from '@/hooks/useAuth';
import PageQueryState from '@/components/shared/PageQueryState';
import VerificationBadge from '@/components/shared/VerificationBadge';
import { useToast } from '@/components/ui/Toast';
import Card, { CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';

export default function CompanyProfile() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { updateUser } = useAuth();
  const { data: companyProfile, isLoading, isError, error, refetch } = useCompanyProfile();

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: '',
    industry: '',
    description: '',
    location: '',
    website: '',
    contactEmail: '',
    contactPhone: '',
  });

  useEffect(() => {
    if (!companyProfile) return;
    setForm({
      name: companyProfile.name || '',
      industry: companyProfile.industry || '',
      description: companyProfile.description || '',
      location: companyProfile.location || '',
      website: companyProfile.website || '',
      contactEmail: companyProfile.contactEmail || '',
      contactPhone: companyProfile.contactPhone || '',
    });
  }, [companyProfile]);

  const handleSave = async () => {
    if (!form.name.trim()) {
      setErrors({ name: 'Company name is required' });
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      const updated = await companyApi.updateProfile({
        name: form.name.trim(),
        industry: form.industry.trim() || null,
        description: form.description.trim() || null,
        location: form.location.trim() || null,
        website: form.website.trim() || null,
        contactEmail: form.contactEmail.trim() || null,
        contactPhone: form.contactPhone.trim() || null,
      });
      updateUser({ name: updated.name });
      await queryClient.invalidateQueries({ queryKey: queryKeys.company.profile });
      toast.success('Company profile updated successfully.');
      setEditOpen(false);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message || 'Failed to update company profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageQueryState isLoading={isLoading} isError={isError} error={error} onRetry={refetch} skeleton="cards">
      {companyProfile && (
        <div>
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">Company Profile</h1>
              <p className="text-sm text-slate-600 mt-1">
                Manage your corporate identity, contact details, and trust verification status
              </p>
            </div>
            <Button variant="primary" icon={Edit3} onClick={() => setEditOpen(true)}>
              Edit Profile
            </Button>
          </div>

          <Card className="mb-6">
            <CardBody>
              <div className="flex items-start gap-5 flex-wrap">
                <div className="w-20 h-20 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-3xl font-extrabold flex-shrink-0">
                  {companyProfile.name?.charAt(0).toUpperCase() || <Building2 size={32} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-2xl font-extrabold text-slate-900">{companyProfile.name}</h2>
                    <VerificationBadge status={companyProfile.verificationStatus} />
                  </div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {companyProfile.industry && <Badge variant="primary">{companyProfile.industry}</Badge>}
                    {companyProfile.location && <Badge variant="gray">{companyProfile.location}</Badge>}
                  </div>
                  <p className="text-sm text-slate-600 mt-4 leading-relaxed max-w-3xl">
                    {companyProfile.description || 'Add a company overview so students and colleges understand your engineering culture and domains.'}
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardBody>
                <h3 className="card-title mb-5">Contact & Location</h3>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <Mail size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">CONTACT EMAIL</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {companyProfile.contactEmail || 'Not specified'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">CONTACT PHONE</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {companyProfile.contactPhone || 'Not specified'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Globe size={18} className="text-slate-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-400">WEBSITE</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {companyProfile.website ? (
                          <a href={companyProfile.website} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                            {companyProfile.website}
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
                      <div className="text-xs font-semibold text-slate-400">OFFICE LOCATION</div>
                      <div className="text-sm font-semibold text-slate-900">
                        {companyProfile.location || 'Not specified'}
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
                  <h3 className="card-title">Platform Trust Verification</h3>
                </div>
                <div className="mb-4">
                  <VerificationBadge status={companyProfile.verificationStatus} />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Verified status is granted by a SkillBridge Platform Administrator after reviewing your organization details. Verified employers display a trust badge on all published opportunities.
                </p>
              </CardBody>
            </Card>
          </div>

          <Modal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            title="Edit Company Profile"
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
              label="Company Name"
              name="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Industry Sector"
                name="industry"
                placeholder="e.g. Cloud & Software"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                error={errors.industry}
              />
              <Input
                label="Office Location"
                name="location"
                placeholder="e.g. Bengaluru, India"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                error={errors.location}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Contact Email"
                name="contactEmail"
                type="email"
                placeholder="careers@company.com"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                error={errors.contactEmail}
              />
              <Input
                label="Contact Phone"
                name="contactPhone"
                placeholder="+91 80 1234 5678"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                error={errors.contactPhone}
              />
            </div>
            <Input
              label="Website URL"
              name="website"
              placeholder="https://company.com"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              error={errors.website}
            />
            <Input
              label="Company Description"
              name="description"
              type="textarea"
              placeholder="Describe your company mission, engineering teams, and products..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              error={errors.description}
            />
          </Modal>
        </div>
      )}
    </PageQueryState>
  );
}
