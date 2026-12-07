export enum ProductCondition {
  FAIR = 'FAIR',
  GOOD = 'GOOD',
  EXCELLENT = 'EXCELLENT',
  PRISTINE = 'PRISTINE',
}

export enum ProductStatus {
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  SUSPENDED = 'SUSPENDED',
  ACTIVE = 'ACTIVE',
  HELD = 'HELD',
  SOLD = 'SOLD',
  INACTIVE = 'INACTIVE',
}

export enum ProductEvent {
  EDIT = 'EDIT',
  SUBMIT = 'SUBMIT',
  CANCEL = 'CANCEL',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  SUSPEND = 'SUSPEND',
}
