<?php

// SECRET used for generating auth_token
define('API_SECRET', 'THIS_IS_A_SECRET_CHANGE_ME_123456789!!!');

// Folder where profile pictures will be saved (FILE SYSTEM PATH)
define('UPLOAD_DIR', __DIR__ . '/../../uploads/profile_pics/');

// URL prefix so frontend can load the saved images
define('UPLOAD_URL_PREFIX', '/BARANGAY_MANAGEMENT_SYSTEM/uploads/profile_pics/');
