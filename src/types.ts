export type User = {
  id: string;
  username: string;
  email: string;
};

export type BankAccount = {
  id: string;
  ifscCode: string;
  branchName: string;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  createdAt?: string;
  updatedAt?: string;
};