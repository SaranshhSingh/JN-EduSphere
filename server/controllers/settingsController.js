import Settings from '../models/Settings.js';

/**
 * Initialize or get app settings
 * @route GET /api/settings
 * @access Public (read), Admin (write)
 */
export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    // If settings don't exist, create default
    if (!settings) {
      settings = new Settings();
      await settings.save();
    }
    
    // Check if user is admin to send full settings
    const isAdmin = req.user && req.user.role === 'admin';
    
    if (isAdmin) {
      // Send all settings to admin (excluding sensitive _id and __v)
      const adminSettings = settings.toObject();
      delete adminSettings._id;
      delete adminSettings.__v;
      
      return res.status(200).json({
        success: true,
        ...adminSettings
      });
    }
    
    // For non-admin users, send only public settings
    const publicSettings = {
      platformName: settings.platformName,
      platformLogo: settings.platformLogo,
      platformEmail: settings.platformEmail,
      platformPhone: settings.platformPhone,
      enablePayments: settings.enablePayments,
      enableLiveClasses: settings.enableLiveClasses,
      enableTests: settings.enableTests,
      stripePublishableKey: settings.stripePublishableKey,
    };
    
    res.status(200).json({
      success: true,
      data: publicSettings
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch settings',
      error: error.message
    });
  }
};

/**
 * Update app settings (Admin only)
 * @route PUT /api/settings
 * @access Admin only
 */
export const updateSettings = async (req, res) => {
  try {
    const allowedFields = [
      'siteName', 'siteDescription', 'contactEmail', 'supportEmail', 
      'phoneNumber', 'address', 'allowRegistration', 'emailVerificationRequired',
      'maintenanceMode', 'razorpayEnabled', 'razorpayKeyId', 'razorpayKeySecret',
      'stripeEnabled', 'stripePublishableKey', 'stripeSecretKey',
      'smtpHost', 'smtpPort', 'smtpUser', 'smtpPassword', 
      'smtpFromEmail', 'smtpFromName', 'firebaseEnabled', 'youtubeApiKey'
    ];

    console.log('Updating settings with data:', req.body);

    let settings = await Settings.findOne();
    
    if (!settings) {
      console.log('No settings found, creating new document');
      settings = new Settings({ _id: 'app_settings' });
    }
    
    // Update only allowed fields
    let updatedCount = 0;
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
        updatedCount++;
      }
    });
    
    console.log(`Updated ${updatedCount} fields`);
    
    await settings.save();
    console.log('Settings saved successfully');
    
    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update settings',
      error: error.message
    });
  }
};
