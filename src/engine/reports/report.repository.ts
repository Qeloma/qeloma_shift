import { ChangeReport } from '../../types/qeloma.js';

export class ReportRepository {
  private static reports: Map<string, ChangeReport> = new Map();

  static saveReport(report: ChangeReport): void {
    this.reports.set(report.reportId, report);
  }

  static getReport(reportId: string): ChangeReport | undefined {
    return this.reports.get(reportId);
  }

  static listReports(tenantId: string = 'tenant_default'): ChangeReport[] {
    return Array.from(this.reports.values())
      .filter((r) => r.tenantId === tenantId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static markActionHandled(reportId: string, changeId: string): ChangeReport | undefined {
    const report = this.reports.get(reportId);
    if (report) {
      const item = report.changes.find((c) => c.id === changeId);
      if (item) {
        item.status = 'handled';
      }
    }
    return report;
  }
}
