import type {
  RegisterFieldErrors,
  RegisterFieldName,
  RegisterFiles,
  RegisterFormValues,
} from '../types'
import { validateRegisterField } from './membership.api'

export type RegisterStepId = 'personal' | 'documents' | 'family' | 'contact' | 'intro'
export type RegisterStepField = RegisterFieldName | 'document_proof' | 'profile_image'

export interface RegisterStep {
  id: RegisterStepId
  title: string
  shortTitle: string
  description: string
  /** Visual order of the fields in this step, also used to focus the first invalid one. */
  fields: RegisterStepField[]
}

/**
 * The register form split into short steps so the user never faces one long
 * page. Field names stay identical to the CRM payload fields.
 */
export const REGISTER_STEPS: RegisterStep[] = [
  {
    id: 'personal',
    title: 'Personal Details',
    shortTitle: 'Personal',
    description: 'Basic information about you, as per your ID proof.',
    fields: [
      'appli_name',
      'user_gender',
      'f_mgotra',
      'f_mstate',
      'user_mobile_number',
      'appli_email',
      'f_mdob',
      'f_mblood',
      'user_qualification',
    ],
  },
  {
    id: 'documents',
    title: 'ID & Documents',
    shortTitle: 'Documents',
    description: 'Select your proof type and upload a clear photo and document copy.',
    fields: ['user_proof_identification', 'user_pan_no', 'document_proof', 'profile_image'],
  },
  {
    id: 'family',
    title: 'Family Details',
    shortTitle: 'Family',
    description: 'Spouse and father details. Spouse fields appear when you are married.',
    fields: [
      'married',
      'spouse_name',
      'spouse_mobile',
      'spouse_dob',
      'f_mannidate',
      'father_name',
      'f_mfdob',
      'father_mobile',
      'native_place',
    ],
  },
  {
    id: 'contact',
    title: 'Address & Contact',
    shortTitle: 'Contact',
    description: 'Your residential and office addresses along with a few quick preferences.',
    fields: [
      'residential_add',
      'residential_landmark',
      'residential_city',
      'residential_pin',
      'office_add',
      'office_landmark',
      'office_city',
      'office_pin',
      'office_phone',
      'whats_app',
      'mailaddress',
      'user_resident_to_bang_since',
      'donate_blood',
    ],
  },
  {
    id: 'intro',
    title: 'Introduction & Membership',
    shortTitle: 'Intro & Fees',
    description: 'Tell us who introduced you and choose your membership category.',
    fields: [
      'f_mintroby',
      'f_mmemno',
      'f_mintrophone',
      'f_mintroadd',
      'f_motherorga',
      'org_name',
      'org_type',
      'priceaga',
    ],
  },
]

function validateStepField(
  field: RegisterStepField,
  values: RegisterFormValues,
  files: RegisterFiles,
): string | undefined {
  if (field === 'document_proof') {
    return files.documentProof ? undefined : 'Document proof is required'
  }
  if (field === 'profile_image') {
    return files.profileImage ? undefined : 'Profile image is required'
  }
  return validateRegisterField(field, values)
}

/** Validates only the fields that belong to the given step. */
export function validateRegisterStep(
  step: RegisterStep,
  values: RegisterFormValues,
  files: RegisterFiles,
): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {}
  for (const field of step.fields) {
    const error = validateStepField(field, values, files)
    if (error) errors[field] = error
  }
  return errors
}

/** Returns the index of the first step containing an error, or `-1`. */
export function findStepIndexWithErrors(errors: RegisterFieldErrors): number {
  return REGISTER_STEPS.findIndex((step) =>
    step.fields.some((field) => Boolean(errors[field])),
  )
}
