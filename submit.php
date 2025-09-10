<?php
// Enable error reporting for debugging (remove in production)
error_reporting(E_ALL);
ini_set('display_errors', 0); // Don't display errors to users
ini_set('log_errors', 1);
ini_set('error_log', 'application_errors.log');

// Log function for better debugging
function log_message($message) {
    $timestamp = date('Y-m-d H:i:s');
    file_put_contents('application_submissions.log', "[$timestamp] $message\n", FILE_APPEND);
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    log_message("Form submission started");
    
    // Collect and sanitize form data
    $firstName = htmlspecialchars(trim($_POST['firstName']));
    $lastName = htmlspecialchars(trim($_POST['lastName']));
    $dob = htmlspecialchars(trim($_POST['dob']));
    $gender = htmlspecialchars(trim($_POST['gender']));
    $nationality = htmlspecialchars(trim($_POST['nationality']));
    $idNumber = htmlspecialchars(trim($_POST['idNumber']));
    $email = filter_var(trim($_POST['email']), FILTER_SANITIZE_EMAIL);
    $phone = htmlspecialchars(trim($_POST['phone']));
    $address = htmlspecialchars(trim($_POST['address']));
    $city = htmlspecialchars(trim($_POST['city']));
    $country = htmlspecialchars(trim($_POST['country']));
    $zipCode = htmlspecialchars(trim($_POST['zipCode']));
    $highestEducation = htmlspecialchars(trim($_POST['highestEducation']));
    $institution = htmlspecialchars(trim($_POST['institution']));
    $graduationYear = htmlspecialchars(trim($_POST['graduationYear']));
    $qualification = htmlspecialchars(trim($_POST['qualification']));
    $courseChoice = htmlspecialchars(trim($_POST['courseChoice']));
    $startTerm = htmlspecialchars(trim($_POST['startTerm']));
    $studyMode = htmlspecialchars(trim($_POST['studyMode']));
    $motivation = htmlspecialchars(trim($_POST['motivation']));
    $howHeard = htmlspecialchars(trim($_POST['howHeard']));
    
    // Validate required fields
    $errors = [];
    
    if (empty($firstName)) $errors[] = "First name is required";
    if (empty($lastName)) $errors[] = "Last name is required";
    if (empty($dob)) $errors[] = "Date of birth is required";
    if (empty($gender)) $errors[] = "Gender is required";
    if (empty($nationality)) $errors[] = "Nationality is required";
    if (empty($idNumber)) $errors[] = "ID/Passport number is required";
    if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = "Valid email is required";
    if (empty($phone)) $errors[] = "Phone number is required";
    if (empty($address)) $errors[] = "Address is required";
    if (empty($city)) $errors[] = "City is required";
    if (empty($country)) $errors[] = "Country is required";
    if (empty($highestEducation)) $errors[] = "Highest education level is required";
    if (empty($institution)) $errors[] = "Institution name is required";
    if (empty($graduationYear)) $errors[] = "Graduation year is required";
    if (empty($qualification)) $errors[] = "Qualification is required";
    if (empty($courseChoice)) $errors[] = "Course choice is required";
    if (empty($startTerm)) $errors[] = "Start term is required";
    if (empty($studyMode)) $errors[] = "Study mode is required";
    if (empty($motivation)) $errors[] = "Motivation letter is required";
    if (empty($howHeard)) $errors[] = "How you heard about us is required";
    
    // Check if certificates were uploaded
    if (empty($_FILES['certificates']['name'][0])) {
        $errors[] = "Certificates are required";
    }
    
    // Validate file sizes
    $maxFileSize = 5 * 1024 * 1024; // 5MB
    if (!empty($_FILES['certificates'])) {
        foreach ($_FILES['certificates']['size'] as $size) {
            if ($size > $maxFileSize) {
                $errors[] = "Certificate files must be less than 5MB each";
                break;
            }
        }
    }
    
    if (!empty($_FILES['cv']['size']) && $_FILES['cv']['size'] > $maxFileSize) {
        $errors[] = "CV file must be less than 5MB";
    }
    
    // If there are errors, redirect back with error message
    if (!empty($errors)) {
        log_message("Validation errors: " . implode(", ", $errors));
        $errorMessage = urlencode(implode(", ", $errors));
        header("Location: admissions.html?status=error&message=" . $errorMessage);
        exit;
    }
    
    // Save application to database as backup (pseudo-code)
    try {
        // This would be replaced with your actual database connection and insert query
        // $db = new PDO(...);
        // $stmt = $db->prepare("INSERT INTO applications (...) VALUES (...)");
        // $stmt->execute([...]);
        log_message("Application data validated successfully");
    } catch (Exception $e) {
        log_message("Database save failed: " . $e->getMessage());
        // Continue with email as this is not critical
    }
    
    // Prepare email content
    $to = "admissions@royalafricancollege.mw";
    $subject = "New Application: $firstName $lastName - $courseChoice";
    
    $emailBody = "ROYAL AFRICAN COLLEGE - ADMISSIONS APPLICATION\n\n";
    $emailBody .= "PERSONAL INFORMATION\n";
    $emailBody .= "Full Name: $firstName $lastName\n";
    $emailBody .= "Date of Birth: $dob\n";
    $emailBody .= "Gender: $gender\n";
    $emailBody .= "Nationality: $nationality\n";
    $emailBody .= "ID/Passport Number: $idNumber\n\n";
    
    $emailBody .= "CONTACT INFORMATION\n";
    $emailBody .= "Email: $email\n";
    $emailBody .= "Phone: $phone\n";
    $emailBody .= "Address: $address\n";
    $emailBody .= "City: $city\n";
    $emailBody .= "Country: $country\n";
    $emailBody .= "ZIP/Postal Code: $zipCode\n\n";
    
    $emailBody .= "EDUCATIONAL BACKGROUND\n";
    $emailBody .= "Highest Education: $highestEducation\n";
    $emailBody .= "Institution: $institution\n";
    $emailBody .= "Graduation Year: $graduationYear\n";
    $emailBody .= "Qualification: $qualification\n\n";
    
    $emailBody .= "PROGRAM OF INTEREST\n";
    $emailBody .= "Course Choice: $courseChoice\n";
    $emailBody .= "Start Term: $startTerm\n";
    $emailBody .= "Study Mode: $studyMode\n";
    $emailBody .= "Motivation Letter: $motivation\n\n";
    
    $emailBody .= "ADDITIONAL INFORMATION\n";
    $emailBody .= "How they heard about us: $howHeard\n";
    $emailBody .= "Submission Date: " . date('Y-m-d H:i:s') . "\n";
    
    // Email headers
    $headers = "From: $email\r\n";
    $headers .= "Reply-To: $email\r\n";
    $headers .= "MIME-Version: 1.0\r\n";
    
    // Handle file attachments
    $attachments = [];
    $totalAttachmentSize = 0;
    
    // Process certificates
    if (!empty($_FILES['certificates'])) {
        foreach ($_FILES['certificates']['tmp_name'] as $key => $tmp_name) {
            if ($_FILES['certificates']['error'][$key] === UPLOAD_ERR_OK) {
                $file_tmp = $_FILES['certificates']['tmp_name'][$key];
                $file_name = $_FILES['certificates']['name'][$key];
                $file_size = $_FILES['certificates']['size'][$key];
                $file_type = $_FILES['certificates']['type'][$key];
                
                // Read the file content
                $file_content = file_get_contents($file_tmp);
                $file_content = chunk_split(base64_encode($file_content));
                
                $attachments[] = [
                    'content' => $file_content,
                    'name' => $file_name,
                    'type' => $file_type
                ];
                
                $totalAttachmentSize += $file_size;
            }
        }
    }
    
    // Process CV if uploaded
    if (!empty($_FILES['cv']['tmp_name']) && $_FILES['cv']['error'] === UPLOAD_ERR_OK) {
        $file_tmp = $_FILES['cv']['tmp_name'];
        $file_name = $_FILES['cv']['name'];
        $file_size = $_FILES['cv']['size'];
        $file_type = $_FILES['cv']['type'];
        
        // Read the file content
        $file_content = file_get_contents($file_tmp);
        $file_content = chunk_split(base64_encode($file_content));
        
        $attachments[] = [
            'content' => $file_content,
            'name' => $file_name,
            'type' => $file_type
        ];
        
        $totalAttachmentSize += $file_size;
    }
    
    // Check if total attachment size is too large (10MB)
    if ($totalAttachmentSize > 10 * 1024 * 1024) {
        log_message("Attachments too large: $totalAttachmentSize bytes");
        header("Location: admissions.html?status=error&message=" . urlencode("Total attachment size exceeds 10MB limit. Please reduce file sizes and try again."));
        exit;
    }
    
    // If we have attachments, we need to create a multipart email
    if (!empty($attachments)) {
        // Generate a boundary string
        $boundary = md5(time());
        
        $headers .= "Content-Type: multipart/mixed; boundary=\"$boundary\"\r\n";
        
        // Email body with attachments
        $message = "--$boundary\r\n";
        $message .= "Content-Type: text/plain; charset=\"utf-8\"\r\n";
        $message .= "Content-Transfer-Encoding: 7bit\r\n\r\n";
        $message .= $emailBody . "\r\n\r\n";
        
        // Add attachments
        foreach ($attachments as $attachment) {
            $message .= "--$boundary\r\n";
            $message .= "Content-Type: {$attachment['type']}; name=\"{$attachment['name']}\"\r\n";
            $message .= "Content-Transfer-Encoding: base64\r\n";
            $message .= "Content-Disposition: attachment; filename=\"{$attachment['name']}\"\r\n\r\n";
            $message .= $attachment['content'] . "\r\n\r\n";
        }
        
        $message .= "--$boundary--";
    } else {
        // No attachments, simple email
        $headers .= "Content-Type: text/plain; charset=utf-8\r\n";
        $message = $emailBody;
    }
    
    // Send email
    log_message("Attempting to send email");
    if (mail($to, $subject, $message, $headers)) {
        // Success - redirect back with success message
        log_message("Email sent successfully");
        $successMessage = urlencode("Thank you for your application. We will review it and contact you within 5-7 business days.");
        header("Location: admissions.html?status=success&message=" . $successMessage);
    } else {
        // Error sending email
        $error_msg = "There was an error sending your application. Please try again later.";
        log_message("Email failed to send: " . error_get_last()['message']);
        
        // Try alternative method (save to file)
        $applicationData = [
            'timestamp' => date('Y-m-d H:i:s'),
            'data' => [
                'firstName' => $firstName,
                'lastName' => $lastName,
                'email' => $email,
                'courseChoice' => $courseChoice,
                // Add other important fields as needed
            ]
        ];
        
        file_put_contents('pending_applications.json', json_encode($applicationData) . "\n", FILE_APPEND);
        log_message("Application saved to file as backup");
        
        header("Location: admissions.html?status=error&message=" . urlencode($error_msg . " Your application has been saved and will be processed manually."));
    }
    
    exit;
} else {
    // Not a POST request, redirect to form
    header("Location: admissions.html");
    exit;
}
?>