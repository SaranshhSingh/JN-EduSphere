import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  const [formData, setFormData] = useState({
    siteName: '',
    siteDescription: '',
    contactEmail: '',
    supportEmail: '',
    phoneNumber: '',
    address: '',
    allowRegistration: true,
    emailVerificationRequired: false,
    maintenanceMode: false,
    razorpayEnabled: false,
    razorpayKeyId: '',
    razorpayKeySecret: '',
    stripeEnabled: false,
    stripePublishableKey: '',
    stripeSecretKey: '',
    smtpHost: '',
    smtpPort: '',
    smtpUser: '',
    smtpPassword: '',
    smtpFromEmail: '',
    smtpFromName: '',
    firebaseEnabled: false,
    youtubeApiKey: ''
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_URL}/api/settings`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFormData(prev => ({...prev, ...response.data}));
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/api/settings`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData({...formData, [field]: value});
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F62FE]"></div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen p-4 space-y-4 md:space-y-6 md:p-6">
      {/* Header */}
      <div className="w-full">
        <h1 className="text-2xl font-bold text-white md:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-gray-400 md:text-base">Configure platform settings and preferences</p>
      </div>

      {/* Tabs Container */}
      <div className="w-full bg-[#1a1f2e] rounded-lg border border-gray-800 overflow-hidden">
        {/* Tab Navigation with horizontal scroll */}
        <div className="w-full overflow-x-auto border-b border-gray-800">
          <div className="flex min-w-max">
            {['general', 'payments', 'email', 'integrations'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-shrink-0 px-6 py-3 text-sm font-medium transition-colors whitespace-nowrap capitalize ${
                  activeTab === tab
                    ? 'bg-[#0F62FE] text-white'
                    : 'text-gray-400 hover:text-white hover:bg-[#0B1220]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="w-full p-4 space-y-6 md:p-6">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="w-full space-y-4">
              <h2 className="text-lg font-semibold text-white md:text-xl">General Settings</h2>
              
              <div className="w-full">
                <label className="block mb-2 text-sm font-medium text-gray-300">Site Name</label>
                <input
                  type="text"
                  value={formData.siteName}
                  onChange={(e) => handleChange('siteName', e.target.value)}
                  className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                  placeholder="JN Edusphere"
                />
              </div>

              <div className="w-full">
                <label className="block mb-2 text-sm font-medium text-gray-300">Site Description</label>
                <textarea
                  value={formData.siteDescription}
                  onChange={(e) => handleChange('siteDescription', e.target.value)}
                  className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base resize-none"
                  rows="3"
                  placeholder="Your learning management platform"
                ></textarea>
              </div>

              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">Contact Email</label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => handleChange('contactEmail', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="contact@jnedusphere.com"
                  />
                </div>

                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">Support Email</label>
                  <input
                    type="email"
                    value={formData.supportEmail}
                    onChange={(e) => handleChange('supportEmail', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="support@jnedusphere.com"
                  />
                </div>
              </div>

              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => handleChange('phoneNumber', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="+1 234 567 8900"
                  />
                </div>

                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="123 Education St, City"
                  />
                </div>
              </div>

              <div className="w-full pt-4 space-y-3 border-t border-gray-700">
                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.allowRegistration}
                    onChange={(e) => handleChange('allowRegistration', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-gray-700 text-[#0F62FE] focus:ring-[#0F62FE] focus:ring-offset-0"
                  />
                  <span className="text-sm text-gray-300 transition-colors group-hover:text-white">Allow new user registration</span>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.emailVerificationRequired}
                    onChange={(e) => handleChange('emailVerificationRequired', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-gray-700 text-[#0F62FE] focus:ring-[#0F62FE] focus:ring-offset-0"
                  />
                  <span className="text-sm text-gray-300 transition-colors group-hover:text-white">Require email verification</span>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.maintenanceMode}
                    onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-gray-700 text-[#0F62FE] focus:ring-[#0F62FE] focus:ring-offset-0"
                  />
                  <span className="text-sm text-gray-300 transition-colors group-hover:text-white">Maintenance mode</span>
                </label>
              </div>
            </div>
          )}

          {/* Payment Settings */}
          {activeTab === 'payments' && (
            <div className="w-full space-y-6">
              <div className="w-full">
                <h2 className="mb-4 text-lg font-semibold text-white md:text-xl">Razorpay Configuration</h2>
                <label className="flex items-start mb-4 space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.razorpayEnabled}
                    onChange={(e) => handleChange('razorpayEnabled', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-gray-700 text-[#0F62FE] focus:ring-[#0F62FE] focus:ring-offset-0"
                  />
                  <span className="text-sm text-gray-300 transition-colors group-hover:text-white">Enable Razorpay</span>
                </label>

                {formData.razorpayEnabled && (
                  <div className="w-full space-y-4">
                    <div className="w-full">
                      <label className="block mb-2 text-sm font-medium text-gray-300">Razorpay Key ID</label>
                      <input
                        type="text"
                        value={formData.razorpayKeyId}
                        onChange={(e) => handleChange('razorpayKeyId', e.target.value)}
                        className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                        placeholder="rzp_test_..."
                      />
                    </div>
                    <div className="w-full">
                      <label className="block mb-2 text-sm font-medium text-gray-300">Razorpay Key Secret</label>
                      <input
                        type="password"
                        value={formData.razorpayKeySecret}
                        onChange={(e) => handleChange('razorpayKeySecret', e.target.value)}
                        className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                        placeholder="••••••••••••"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="w-full pt-6 border-t border-gray-700">
                <h2 className="mb-4 text-lg font-semibold text-white md:text-xl">Stripe Configuration</h2>
                <label className="flex items-start mb-4 space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.stripeEnabled}
                    onChange={(e) => handleChange('stripeEnabled', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-gray-700 text-[#0F62FE] focus:ring-[#0F62FE] focus:ring-offset-0"
                  />
                  <span className="text-sm text-gray-300 transition-colors group-hover:text-white">Enable Stripe</span>
                </label>

                {formData.stripeEnabled && (
                  <div className="w-full space-y-4">
                    <div className="w-full">
                      <label className="block mb-2 text-sm font-medium text-gray-300">Stripe Publishable Key</label>
                      <input
                        type="text"
                        value={formData.stripePublishableKey}
                        onChange={(e) => handleChange('stripePublishableKey', e.target.value)}
                        className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                        placeholder="pk_test_..."
                      />
                    </div>
                    <div className="w-full">
                      <label className="block mb-2 text-sm font-medium text-gray-300">Stripe Secret Key</label>
                      <input
                        type="password"
                        value={formData.stripeSecretKey}
                        onChange={(e) => handleChange('stripeSecretKey', e.target.value)}
                        className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                        placeholder="sk_test_..."
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Email Settings */}
          {activeTab === 'email' && (
            <div className="w-full space-y-4">
              <h2 className="mb-4 text-lg font-semibold text-white md:text-xl">SMTP Configuration</h2>

              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">SMTP Host</label>
                  <input
                    type="text"
                    value={formData.smtpHost}
                    onChange={(e) => handleChange('smtpHost', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="smtp.gmail.com"
                  />
                </div>

                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">SMTP Port</label>
                  <input
                    type="number"
                    value={formData.smtpPort}
                    onChange={(e) => handleChange('smtpPort', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="587"
                  />
                </div>
              </div>

              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">SMTP User</label>
                  <input
                    type="text"
                    value={formData.smtpUser}
                    onChange={(e) => handleChange('smtpUser', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="your-email@gmail.com"
                  />
                </div>

                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">SMTP Password</label>
                  <input
                    type="password"
                    value={formData.smtpPassword}
                    onChange={(e) => handleChange('smtpPassword', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="••••••••••••"
                  />
                </div>
              </div>

              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">From Email</label>
                  <input
                    type="email"
                    value={formData.smtpFromEmail}
                    onChange={(e) => handleChange('smtpFromEmail', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="noreply@jnedusphere.com"
                  />
                </div>

                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">From Name</label>
                  <input
                    type="text"
                    value={formData.smtpFromName}
                    onChange={(e) => handleChange('smtpFromName', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="EduSphere"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Integrations */}
          {activeTab === 'integrations' && (
            <div className="w-full space-y-6">
              <div className="w-full">
                <h2 className="mb-4 text-lg font-semibold text-white md:text-xl">Firebase Storage</h2>
                <label className="flex items-start mb-4 space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.firebaseEnabled}
                    onChange={(e) => handleChange('firebaseEnabled', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-gray-700 text-[#0F62FE] focus:ring-[#0F62FE] focus:ring-offset-0"
                  />
                  <span className="text-sm text-gray-300 transition-colors group-hover:text-white">Enable Firebase Storage</span>
                </label>
                <p className="text-xs text-gray-400 md:text-sm">Configure Firebase in firebaseConfig.json</p>
              </div>

              <div className="w-full pt-6 border-t border-gray-700">
                <h2 className="mb-4 text-lg font-semibold text-white md:text-xl">YouTube API</h2>
                <div className="w-full">
                  <label className="block mb-2 text-sm font-medium text-gray-300">YouTube API Key</label>
                  <input
                    type="text"
                    value={formData.youtubeApiKey}
                    onChange={(e) => handleChange('youtubeApiKey', e.target.value)}
                    className="w-full bg-[#0B1220] text-white px-3 py-2.5 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none text-sm md:text-base"
                    placeholder="AIzaSy..."
                  />
                  <p className="mt-2 text-xs text-gray-400 md:text-sm">Required for YouTube video integration</p>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-end w-full pt-6 border-t border-gray-700">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto bg-[#0F62FE] text-white px-6 py-2.5 rounded-lg hover:bg-[#0F62FE]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm md:text-base"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;