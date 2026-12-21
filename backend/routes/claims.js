const express = require('express');
const router = express.Router();
const pool = require('../db');

const formatApplication = (row) => ({
  id: row.id,
  applicationId: row.application_id,
  customerId: row.customer_id,
  customerName: row.customer_name,
  customerEmail: row.customer_email,
  policyId: row.policy_id,
  policyTitle: row.policy_title,
  category: row.category,
  premium: row.premium,
  coverage: row.coverage,
  nomineeName: row.nominee_name,
  nomineeRelation: row.nominee_relation,
  tenureYears: row.tenure_years,
  status: row.status,
  claimStatus: row.claim_status,
  claimAmount: row.claim_amount,
  claimReason: row.claim_reason,
  claimedByRole: row.claimed_by_role,
  claimedByName: row.claimed_by_name,
  claimedAt: row.claimed_at,
  appliedDate: row.applied_date,
  createdAt: row.created_at
});

// ==========================================
// 1. GET ALL POLICY APPLICATIONS / CLAIMS
// Optional query: ?email=customer@example.com
// ==========================================
router.get('/', async (req, res) => {
  const { email } = req.query;
  try {
    let result;
    if (email) {
      result = await pool.query(
        'SELECT * FROM policy_applications WHERE LOWER(customer_email) = LOWER($1) ORDER BY created_at DESC',
        [email]
      );
    } else {
      result = await pool.query(
        'SELECT * FROM policy_applications ORDER BY created_at DESC'
      );
    }
    res.status(200).json(result.rows.map(formatApplication));
  } catch (err) {
    console.error('Error fetching policy applications:', err);
    res.status(500).json({ message: 'Server error while fetching policy applications.' });
  }
});

// ==========================================
// 2. CREATE A NEW POLICY APPLICATION (CUSTOMER)
// ==========================================
router.post('/', async (req, res) => {
  const {
    applicationId,
    customerId,
    customerName,
    customerEmail,
    policyId,
    policyTitle,
    category,
    premium,
    coverage,
    nomineeName,
    nomineeRelation,
    tenureYears,
    appliedDate
  } = req.body;

  if (!customerName || !customerEmail || !policyId || !policyTitle || !nomineeName) {
    return res.status(400).json({ message: 'Missing required policy application fields.' });
  }

  const appId = applicationId || `APP-${Math.floor(100000 + Math.random() * 900000)}`;
  const dateLabel = appliedDate || new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  try {
    const result = await pool.query(
      `INSERT INTO policy_applications (
        application_id, customer_id, customer_name, customer_email,
        policy_id, policy_title, category, premium, coverage,
        nominee_name, nominee_relation, tenure_years, applied_date
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *`,
      [
        appId,
        customerId || null,
        customerName,
        customerEmail,
        policyId,
        policyTitle,
        category || 'GENERAL',
        premium,
        coverage,
        nomineeName,
        nomineeRelation || 'Spouse',
        String(tenureYears || '1'),
        dateLabel
      ]
    );

    res.status(201).json({
      message: `Application for ${policyTitle} submitted successfully.`,
      application: formatApplication(result.rows[0])
    });
  } catch (err) {
    console.error('Error creating policy application:', err);
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Application ID already exists.' });
    }
    res.status(500).json({ message: 'Server error while submitting application.' });
  }
});

// ==========================================
// 3. CLAIM / UPDATE CLAIM ON A CUSTOMER POLICY (AGENT OR ADMIN)
// ==========================================
router.patch('/:applicationId/claim', async (req, res) => {
  const { applicationId } = req.params;
  const {
    claimStatus,
    claimAmount,
    claimReason,
    claimedByRole,
    claimedByName
  } = req.body;

  const allowedRoles = ['agent', 'admin'];
  const role = String(claimedByRole || '').toLowerCase();
  if (!allowedRoles.includes(role)) {
    return res.status(403).json({ message: 'Only agents or admins can claim a customer policy.' });
  }

  const allowedStatuses = ['Claimed', 'Under Review', 'Approved', 'Rejected'];
  const nextClaimStatus = allowedStatuses.includes(claimStatus) ? claimStatus : 'Claimed';
  const nextPolicyStatus =
    nextClaimStatus === 'Rejected' ? 'Rejected' :
    nextClaimStatus === 'Approved' ? 'Approved' :
    'Claimed';

  try {
    const result = await pool.query(
      `UPDATE policy_applications
       SET claim_status = $1,
           status = $2,
           claim_amount = $3,
           claim_reason = $4,
           claimed_by_role = $5,
           claimed_by_name = $6,
           claimed_at = CURRENT_TIMESTAMP
       WHERE application_id = $7
       RETURNING *`,
      [
        nextClaimStatus,
        nextPolicyStatus,
        claimAmount || null,
        claimReason || null,
        role,
        claimedByName || (role === 'admin' ? 'Admin' : 'Agent'),
        applicationId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Customer policy application not found.' });
    }

    res.status(200).json({
      message: `Policy ${applicationId} marked as "${nextClaimStatus}" by ${role.toUpperCase()}.`,
      application: formatApplication(result.rows[0])
    });
  } catch (err) {
    console.error('Error claiming policy:', err);
    res.status(500).json({ message: 'Server error while claiming customer policy.' });
  }
});

module.exports = router;
