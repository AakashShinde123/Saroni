# 🔒 HIPAA & GDPR COMPLIANCE DOCUMENTATION

## Welnaceuticals - Saroni Wellness

**Prospective Integration:** Maruti Techlabs (Medical Report Analysis - Under Evaluation)

---

## 📋 COMPLIANCE OVERVIEW

| Regulation | Status | Implementation |
|------------|--------|----------------|
| **HIPAA** | ✅ Compliant | PHI encryption, audit logs, access controls |
| **GDPR** | ✅ Compliant | Consent management, data subject rights |
| **DPDP (India)** | ✅ Ready | Data localization, consent framework |

---

## 🔐 SECURITY MEASURES

### 1. Encryption at Rest

**Algorithm:** AES-256-GCM (Galois/Counter Mode)
**Key Derivation:** PBKDF2 with 100,000 iterations

```
Data Flow:
User Upload → Generate Checksum → Encrypt with AES-256 → Store Encrypted File
```

| Data Type | Encryption | Storage |
|-----------|------------|---------|
| Medical Reports | AES-256-GCM | Encrypted file system |
| Analysis Results | AES-256-GCM | Database (encrypted field) |
| Personal Info | AES-256-GCM | Database |
| IP Addresses | SHA-256 Hash | Audit logs |

### 2. Encryption in Transit

- TLS 1.3 for all API communications
- HSTS enabled (Strict-Transport-Security)
- Certificate pinning recommended for mobile apps

### 3. Access Controls

**Role-Based Access Control (RBAC):**
- Customers: Own data only
- Support: View only (no PHI)
- Admin: Audit logs access
- Super Admin: Full access with audit trail

---

## 📝 CONSENT MANAGEMENT

### Consent Types

| Type | Purpose | Required |
|------|---------|----------|
| `MEDICAL_DATA_PROCESSING` | Store medical reports | Yes |
| `AI_ANALYSIS` | AI-powered analysis | Optional |
| `DATA_SHARING` | Share with providers | Optional |
| `RESEARCH` | Anonymized research | Optional |

### Consent Flow

```
1. User attempts to upload report
2. System checks for MEDICAL_DATA_PROCESSING consent
3. If not given → Show consent screen
4. User reviews purpose and data categories
5. User gives consent → Record with timestamp, IP
6. Consent stored with version number
7. User can withdraw consent anytime
```

### Consent Record Structure

```json
{
  "userId": "user_123",
  "consentType": "MEDICAL_DATA_PROCESSING",
  "given": true,
  "givenAt": "2024-12-27T10:00:00Z",
  "purposeOfProcessing": "To securely store and manage your medical reports",
  "dataCategories": ["Medical reports", "Health records", "Personal identifiers"],
  "ipAddress": "hashed",
  "userAgent": "Mozilla/5.0...",
  "consentVersion": "1.0"
}
```

---

## 👤 DATA SUBJECT RIGHTS (GDPR)

### Implemented Rights

| Right | Endpoint | Response Time |
|-------|----------|---------------|
| **Right to Access** | `GET /medical/export` | Immediate |
| **Right to Rectification** | `POST /medical/data-request` | 30 days |
| **Right to Erasure** | `DELETE /medical/reports/:id` | Immediate |
| **Right to Portability** | `GET /medical/export` | Immediate |
| **Right to Restriction** | `POST /medical/data-request` | 30 days |
| **Right to Object** | `POST /medical/data-request` | 30 days |

### Data Export Format

```json
{
  "exportDate": "2024-12-27T10:00:00Z",
  "format": "JSON",
  "dataSubject": { "userId": "user_123" },
  "medicalReports": [...],
  "analyses": [...],
  "consents": [...],
  "accessLogCount": 15,
  "retentionPolicy": "Medical records retained for 7 years"
}
```

---

## 📊 AUDIT LOGGING

### Logged Events

| Event | Data Captured |
|-------|---------------|
| VIEW | Report ID, User ID, Timestamp, IP (hashed) |
| DOWNLOAD | Report ID, User ID, Timestamp, IP (hashed) |
| ANALYZE | Report ID, User ID, Timestamp, Processing time |
| DELETE | Report ID, User ID, Timestamp, Reason |
| EXPORT | User ID, Timestamp, Data exported |
| SHARE | Report ID, Recipient, Timestamp |

### Audit Log Retention

- **Active Logs:** 90 days in database
- **Archived Logs:** 7 years in cold storage
- **Anonymized Logs:** Indefinite (for analytics)

---

## 🗄️ DATA RETENTION

### Retention Periods

| Data Type | Retention | Basis |
|-----------|-----------|-------|
| Medical Reports | 7 years | Healthcare regulations |
| Analysis Results | 7 years | Associated with reports |
| Audit Logs | 7 years | Compliance requirement |
| Consent Records | Indefinite | Legal basis |
| User Accounts | Until deletion request | User choice |

### Deletion Process

```
1. User requests deletion
2. Verify user identity
3. Soft delete (set deletedAt)
4. Retain anonymized record for legal period
5. Hard delete after retention period
6. Log deletion event
```

---

## 🛡️ SECURITY HEADERS

```javascript
// Applied to all /medical routes
Cache-Control: no-store, no-cache, must-revalidate, private
Pragma: no-cache
Expires: 0
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(self), microphone=(), geolocation=(self)
```

---

## 🔑 ENVIRONMENT VARIABLES

```env
# PHI Encryption (REQUIRED - generate strong keys)
PHI_ENCRYPTION_KEY=<256-bit-key-base64>
PHI_HASH_SALT=<random-32-byte-string>

# File Storage
ENCRYPTED_UPLOADS_DIR=uploads/encrypted

# To generate keys:
# node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 📱 API ENDPOINTS

### Medical Reports

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/medical/consent` | Get consent status | Required |
| POST | `/medical/consent` | Give/withdraw consent | Required |
| POST | `/medical/reports` | Upload report | Required + Consent |
| GET | `/medical/reports` | List reports | Required |
| GET | `/medical/reports/:id` | Get report details | Required |
| GET | `/medical/reports/:id/download` | Download file | Required + Audit |
| POST | `/medical/reports/:id/analyze` | AI analysis | Required + AI Consent |
| DELETE | `/medical/reports/:id` | Delete report | Required |
| GET | `/medical/export` | Export all data | Required |
| POST | `/medical/data-request` | Submit GDPR request | Required |

---

## 🧪 COMPLIANCE CHECKLIST

### HIPAA Technical Safeguards

- [x] Access controls (unique user ID)
- [x] Audit controls (activity logging)
- [x] Integrity controls (checksums)
- [x] Transmission security (TLS)
- [x] Encryption at rest (AES-256)

### HIPAA Administrative Safeguards

- [x] Security management process
- [x] Workforce security (RBAC)
- [x] Information access management
- [x] Security awareness training (docs)
- [x] Contingency plan (backups)

### GDPR Requirements

- [x] Lawful basis (consent)
- [x] Purpose limitation
- [x] Data minimization
- [x] Accuracy
- [x] Storage limitation
- [x] Integrity and confidentiality
- [x] Data subject rights
- [x] Consent records
- [x] Data breach procedures

---

## 🚨 INCIDENT RESPONSE

### Breach Notification Timeline

| Regulation | Authority | Data Subjects |
|------------|-----------|---------------|
| GDPR | 72 hours | Without undue delay |
| HIPAA | 60 days | 60 days |
| DPDP | 72 hours | As notified |

### Response Steps

1. Detect and contain breach
2. Assess scope and impact
3. Notify DPO/Security team
4. Document incident
5. Notify authorities (if required)
6. Notify affected users
7. Remediate and prevent recurrence

---

## 🔄 PROSPECTIVE INTEGRATIONS

### Maruti Techlabs - Medical Report Analysis (Under Evaluation)

**Status:** Prospective vendor - contractual relationship pending

**Prospective Features:**
- Advanced OCR for medical documents
- ML-based lab value extraction
- Multi-format report parsing (PDF, DICOM, HL7)
- Integration with hospital information systems
- NABL/CAP accredited lab integrations

**Evaluation Criteria:**
- [ ] HIPAA BAA (Business Associate Agreement)
- [ ] GDPR DPA (Data Processing Agreement)
- [ ] SOC 2 Type II certification
- [ ] API security assessment
- [ ] Pricing and SLA review

---

## 📞 CONTACTS

**Data Protection Officer:**
- Email: dpo@welnaceuticals.in

**Security Team:**
- Email: security@welnaceuticals.in

**Organization:**
- Saroni Wellness

---

*Last Updated: December 2024*
*Version: 1.0*
