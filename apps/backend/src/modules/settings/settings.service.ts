import { Injectable } from '@nestjs/common';
import { CompanySettings } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { COMPANY } from '../../shared/constants/company.constant';
import { UpdateCompanySettingsDto } from './dto/update-company-settings.dto';

const SETTINGS_ID = 'default';

const defaultSettings = {
  id: SETTINGS_ID,
  legalName: COMPANY.legalName,
  displayName: COMPANY.displayName,
  addressLine1: COMPANY.addressLine1,
  addressLine2: COMPANY.addressLine2,
  locationLabel: COMPANY.locationLabel,
  latitude: COMPANY.coordinates.lat,
  longitude: COMPANY.coordinates.lng,
  capital: COMPANY.capital,
  phone: COMPANY.phone,
  whatsapp: COMPANY.whatsapp,
  email: COMPANY.email,
  ninea: COMPANY.ninea,
  rc: COMPANY.rc,
  bankName: COMPANY.bankName,
  bankCode: COMPANY.bankCode,
  branchCode: COMPANY.branchCode,
  accountNumber: COMPANY.accountNumber,
  ribKey: COMPANY.ribKey,
  iban: COMPANY.iban,
  bic: COMPANY.bic,
  swift: COMPANY.swift,
  bankAccount: COMPANY.bankAccount,
};

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCompanySettings() {
    const settings = await this.prisma.companySettings.upsert({
      where: { id: SETTINGS_ID },
      update: {},
      create: defaultSettings,
    });

    return this.serialize(settings);
  }

  async updateCompanySettings(dto: UpdateCompanySettingsDto) {
    await this.getCompanySettings();

    const settings = await this.prisma.companySettings.update({
      where: { id: SETTINGS_ID },
      data: this.toUpdateData(dto),
    });

    return this.serialize(settings);
  }

  private toUpdateData(dto: UpdateCompanySettingsDto) {
    const data = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    ) as UpdateCompanySettingsDto;

    if (!data.bankAccount && (data.bankName || data.iban)) {
      data.bankAccount = `${data.bankName ?? COMPANY.bankName} - IBAN ${data.iban ?? COMPANY.iban}`;
    }

    return data;
  }

  private serialize(settings: CompanySettings) {
    return {
      legalName: settings.legalName,
      displayName: settings.displayName,
      addressLine1: settings.addressLine1,
      addressLine2: settings.addressLine2,
      locationLabel: settings.locationLabel,
      coordinates: {
        lat: settings.latitude,
        lng: settings.longitude,
      },
      capital: settings.capital,
      phone: settings.phone,
      whatsapp: settings.whatsapp,
      email: settings.email,
      ninea: settings.ninea,
      rc: settings.rc,
      bankName: settings.bankName,
      bankCode: settings.bankCode,
      branchCode: settings.branchCode,
      accountNumber: settings.accountNumber,
      ribKey: settings.ribKey,
      iban: settings.iban,
      bic: settings.bic,
      swift: settings.swift,
      bankAccount: settings.bankAccount,
      updatedAt: settings.updatedAt,
    };
  }
}
