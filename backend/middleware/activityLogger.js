const { logActivity } = require('../config/logger');

// Middleware to log user activities
const activityLogger = (action, resourceType = null) => {
  return (req, res, next) => {
    console.log('Activity logger middleware called for:', action); // Debug
    
    // Store original json function
    const originalJson = res.json;

    // Override json function to log after response
    res.json = function (data) {
      console.log('res.json called, status:', res.statusCode); // Debug
      
      // Only log successful requests (2xx status codes)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const userId = req.user?.id || null;
        const resourceId = req.params?.id || req.params?.userId || req.params?.expenseId || req.params?.groupId || null;

        console.log('About to log activity:', { userId, action, resourceId }); // Debug
        
        // Log activity immediately
        try {
          logActivity(userId, action, {
            resourceType,
            resourceId,
            data: {
              body: req.body,
              params: req.params,
              query: req.query
            },
            ipAddress: req.ip || req.connection.remoteAddress,
            userAgent: req.headers['user-agent'],
            method: req.method,
            endpoint: req.originalUrl,
            statusCode: res.statusCode
          });
        } catch (error) {
          console.error('Error logging activity:', error);
        }
      }

      // Call original json
      return originalJson.call(this, data);
    };

    next();
  };
};

module.exports = { activityLogger };
