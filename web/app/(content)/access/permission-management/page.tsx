'use client';

import { PermissionCodes } from '@saas-forge/contracts/authz';
import { Permission } from '../../_components/permission';
import { PermissionDetailPanel } from './_components/permission-detail-panel';
import { PermissionFilterBar } from './_components/permission-filter-bar';
import { PermissionManagementLayout } from './_components/permission-management-layout';
import { PermissionTable } from './_components/permission-table';
import { usePermissionManagementList } from './_hooks/use-permission-management-list';

export default function PermissionManagementPage() {
  const permissionList = usePermissionManagementList();

  return (
    <Permission permissions={[PermissionCodes.PERMISSION_READ]}>
      <PermissionManagementLayout
        detailOpen={permissionList.detailOpen}
        filterBar={
          <PermissionFilterBar
            categories={permissionList.categories}
            category={permissionList.category}
            keyword={permissionList.keyword}
            loading={permissionList.loading}
            onCategoryChange={permissionList.updateCategory}
            onKeywordChange={permissionList.updateKeyword}
            onRefresh={() => void permissionList.loadPermissions()}
            onReset={permissionList.resetFilters}
          />
        }
        table={
          <PermissionTable
            error={permissionList.error}
            loading={permissionList.loading}
            page={permissionList.page}
            pageSize={permissionList.pageSize}
            permissions={permissionList.permissions}
            selectedPermission={permissionList.selectedPermission}
            total={permissionList.total}
            onPageChange={permissionList.setPage}
            onPageSizeChange={permissionList.updatePageSize}
            onRowClick={permissionList.openDetail}
          />
        }
        detailPanel={
          <PermissionDetailPanel
            permission={permissionList.selectedPermission}
            onClose={() => permissionList.setDetailOpen(false)}
          />
        }
      />
    </Permission>
  );
}
