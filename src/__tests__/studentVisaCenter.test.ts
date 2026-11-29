import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import app, { requestsStore, quotesStore } from '../../server';
import { CANONICAL_COUNTRY_VISAS } from '../data/visaRequirementsData';
import { AuthProvider } from '../context/AuthContext';
import {
  AZRAQ_STUDENT_SERVICE_CHARGE_LABEL,
  STUDENT_COUNTRIES,
  STUDENT_INSTITUTIONS,
  STUDENT_PROGRAMS,
  STUDENT_STUDY_LEVELS,
  STUDENT_DOCUMENT_ITEMS,
  STUDENT_HOW_IT_WORKS_STEPS,
  YES_INTERNATIONAL_COLLEGE,
  CHINA_INSTITUTIONS,
  ISTANBUL_BEYKENT_UNIVERSITY,
  getStudentCountryBySlug,
  getStudentInstitutionBySlug,
} from '../data/student-visa';
import { StudentVisaLanding } from '../components/student-visa/StudentVisaLanding';
import { renderSeoPage } from '../lib/serverSeoHtmlRenderer';

const SAMPLE_HTML_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Default Title</title>
    <meta name="description" content="Default description" />
    <link rel="canonical" href="https://www.azraqtrips.com/" />
  </head>
  <body><div id="root"></div></body>
</html>`;

describe('Simple Student Visa Center — Confidentiality, Structure, SSR & API Flows', () => {
  let server: Server;
  let baseUrl: string;
  let studentToken: string;
  let otherUserToken: string;

  beforeAll(async () => {
    server = createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;

    const studentEmail = `student_${Date.now()}_${Math.random().toString(36).slice(2, 6)}@example.com`;
    const regStudent = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Bangladeshi Applicant',
        email: studentEmail,
        phone: '01711223344',
        country: 'Bangladesh',
        password: 'StudentPassword123!',
        confirmPassword: 'StudentPassword123!',
        agreeTerms: true,
      }),
    });
    const regStudentData = await regStudent.json();
    studentToken = regStudentData.token;

    const otherEmail = `other_${Date.now()}_${Math.random().toString(36).slice(2, 6)}@example.com`;
    const regOther = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Other User',
        email: otherEmail,
        phone: '01811223344',
        country: 'Bangladesh',
        password: 'OtherPassword123!',
        confirmPassword: 'OtherPassword123!',
        agreeTerms: true,
      }),
    });
    const regOtherData = await regOther.json();
    otherUserToken = regOtherData.token;
  }, 30000);

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  describe('1. Confidential Rate Protection & Authoritative Academic Dataset', () => {
    it('never leaks B2B terms, private fee figures, RM, RMB, CNY, USD, or tuition numbers anywhere in public data', () => {
      const serialized = JSON.stringify({
        STUDENT_COUNTRIES,
        STUDENT_INSTITUTIONS,
        STUDENT_PROGRAMS,
        STUDENT_DOCUMENT_ITEMS,
      });

      expect(serialized).not.toMatch(/\bB2B\b/i);
      expect(serialized).not.toMatch(/partner rate|wholesale rate|internal pricing/i);
      expect(serialized).not.toMatch(/RM\s?\d/i);
      expect(serialized).not.toMatch(/\bRMB\b|\bCNY\b|\bUSD\b|\$\d/i);
      expect(serialized).not.toMatch(/\btuition\b/i);
      expect(serialized).not.toMatch(/300,000|5,000|12,000|9,000|10,500|11,500|2,650/);
      expect(AZRAQ_STUDENT_SERVICE_CHARGE_LABEL).toBe('Azraq Trips Service Charge: ৳50,000');
    });

    it('keeps Tourist Visa CANONICAL_COUNTRY_VISAS intact and separate', () => {
      expect(Array.isArray(CANONICAL_COUNTRY_VISAS)).toBe(true);
      expect(CANONICAL_COUNTRY_VISAS.length).toBeGreaterThanOrEqual(5);
      expect(CANONICAL_COUNTRY_VISAS.some((v) => v.country === 'Malaysia')).toBe(true);
      expect(CANONICAL_COUNTRY_VISAS.some((v) => v.country === 'Thailand')).toBe(true);
    });

    it('preserves supported countries, YES International College (15 courses), 49 China campuses (01-45, M01-M06), and Istanbul Beykent University', () => {
      expect(STUDENT_COUNTRIES.map((c) => c.slug)).toEqual(['malaysia', 'china', 'turkey']);
      expect(YES_INTERNATIONAL_COLLEGE.programs.length).toBe(15);
      expect(ISTANBUL_BEYKENT_UNIVERSITY.programs.length).toBe(3);

      expect(CHINA_INSTITUTIONS.length).toBe(49);
      const allChinaCodes = new Set(CHINA_INSTITUTIONS.flatMap((inst) => inst.catalogCodes));
      for (let i = 1; i <= 45; i++) {
        expect(allChinaCodes.has(String(i).padStart(2, '0'))).toBe(true);
      }
      for (let m = 1; m <= 6; m++) {
        expect(allChinaCodes.has(`M0${m}`)).toBe(true);
      }

      expect(STUDENT_STUDY_LEVELS.length).toBe(10);
      expect(STUDENT_HOW_IT_WORKS_STEPS.map((s) => s.title)).toEqual([
        'Submit Your Information',
        'Get Admission Guidance',
        'Complete Your Documents',
        'Receive Student Visa Assistance',
      ]);
      expect(getStudentCountryBySlug('turkiye')?.slug).toBe('turkey');
      expect(getStudentInstitutionBySlug('yes-international-college')?.name).toBe('YES International College');
    });
  });

  describe('2. Clean A-H Page Markup & Confidentiality Verification', () => {
    it('renders Hero, Study Destinations, Universities & Programs, Admission Requirements, Documents, ৳50,000 Service Charge, How It Works, and Apply Now form without B2B/fee leakage', () => {
      const html = renderToStaticMarkup(
        React.createElement(AuthProvider, null, React.createElement(StudentVisaLanding))
      );

      expect(html).toContain('Start Your Study Abroad Journey with Azraq Trips');
      expect(html).toContain('Explore Study Destinations');
      expect(html).toContain('Academic Requirements');
      expect(html).toContain('English-Language Requirements');
      expect(html).toContain('Azraq Trips Service Charge: ৳50,000');
      expect(html).toContain('Submit Your Information');
      expect(html).toContain('Get Admission Guidance');
      expect(html).toContain('Complete Your Documents');
      expect(html).toContain('Receive Student Visa Assistance');
      expect(html).toContain('Full Name');
      expect(html).toContain('WhatsApp Number');
      expect(html).toContain('Email Address');
      expect(html).toContain('Preferred Country');
      expect(html).toContain('Preferred Study Program');
      expect(html).toContain('Academic Qualification');

      // Zero confidential B2B or tuition numbers in rendered HTML
      expect(html).not.toMatch(/\bB2B\b/i);
      expect(html).not.toMatch(/RM\s?\d|\$\d|\bRMB\b|\bCNY\b/i);
      expect(html).not.toMatch(/\btuition\b/i);
    });
  });

  describe('3. SSR SEO Rendering for Dedicated Student Visa Routes', () => {
    it('renders Student Visa SSR pages cleanly without colliding with /visa/:country or leaking private fees', () => {
      const hub = renderSeoPage('/visa/student', SAMPLE_HTML_TEMPLATE);
      expect(hub.statusCode).toBe(200);
      expect(hub.html).toContain('Start Your Study Abroad Journey with Azraq Trips');
      expect(hub.html).toContain('Azraq Trips Service Charge: ৳50,000');
      expect(hub.html).not.toMatch(/\bB2B\b|RM\s?\d|\$\d|\btuition\b/i);

      const malaysiaStudy = renderSeoPage('/visa/student/destinations/malaysia', SAMPLE_HTML_TEMPLATE);
      expect(malaysiaStudy.statusCode).toBe(200);
      expect(malaysiaStudy.html).toContain('Study in Malaysia');

      const touristMalaysia = renderSeoPage('/visa/malaysia', SAMPLE_HTML_TEMPLATE);
      expect(touristMalaysia.statusCode).toBe(200);
      expect(touristMalaysia.html).toContain('Malaysia');
    });
  });

  describe('4. Streamlined 7-Field Student Enquiry Submission & Document Security', () => {
    it('submits the streamlined 7-field enquiry form to the existing requestsStore & quotesStore infrastructure', async () => {
      const res = await fetch(`${baseUrl}/api/student-visa/assessment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: 'Nusrat Jahan',
          phone: '01722334455',
          email: 'nusrat.student@example.com',
          preferredCountry: 'Malaysia',
          desiredCourse: 'Diploma in Computer Science (in collaboration with UTM)',
          academicBackground: 'HSC 2025 GPA 4.80',
          additionalNotes: 'Looking for upcoming intake admission guidance.',
        }),
      });
      expect(res.status).toBe(201);
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.requestId).toMatch(/^AZQ-/);

      const storedReq = requestsStore.getAllRequests().requests.find((r) => r.request_id === body.requestId);
      expect(storedReq).toBeDefined();
      expect(storedReq?.request_type).toBe('student_visa');

      const storedQuote = quotesStore.find((q) => q.id === body.requestId);
      expect(storedQuote).toBeDefined();
      expect((storedQuote as any)?.visaType).toBe('Student');
      expect((storedQuote as any)?.studentAssessment?.academicBackground).toBe('HSC 2025 GPA 4.80');
    });

    it('enforces upload magic-byte validation and strict document access control', async () => {
      const htmlDataUrl =
        'data:text/html;base64,' + Buffer.from('<script>alert(1)</script>').toString('base64');
      const badRes = await fetch(`${baseUrl}/api/student-visa/upload-document`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: 'bad.pdf', category: 'academic', dataUrl: htmlDataUrl }),
      });
      expect(badRes.status).toBe(400);

      const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n');
      const pdfDataUrl = 'data:application/pdf;base64,' + pdfBytes.toString('base64');
      const uploadRes = await fetch(`${baseUrl}/api/student-visa/upload-document`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({
          fileName: 'Transcript.pdf',
          category: 'academic',
          dataUrl: pdfDataUrl,
        }),
      });
      expect(uploadRes.status).toBe(201);
      const uploadData = await uploadRes.json();

      const denyOther = await fetch(`${baseUrl}/api/student-visa/documents/${uploadData.document.id}`, {
        headers: { Authorization: `Bearer ${otherUserToken}` },
      });
      expect(denyOther.status).toBe(403);

      const allowOwner = await fetch(`${baseUrl}/api/student-visa/documents/${uploadData.document.id}`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      expect(allowOwner.status).toBe(200);
    });
  });
});
