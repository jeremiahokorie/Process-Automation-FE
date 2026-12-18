import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { ColumnDef, VisibilityState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import useGetBasepa from "@/api/basepa/use-get-basepa";
import useFilteredList from "@/hooks/use-filtered-list";
import useTableFilters from "@/hooks/use-table-filters";
import StatusFilter from "@/components/ui/table/status-filter";
import StatusText from "@/components/ui/table/status-text";
import ApplicationActions from "@/components/payment/application-actions";
import { REVIEW_STATUSES } from "@/lib/client-filter";
import { ASEPA_SEARCH_FIELDS } from "../search-fields";

const UserBasepaTable = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    wasteSource: false,
    email: false,
    permitType: false,
    phone: false,
    isPayed: false,
  });

  const filters = useTableFilters({ fields: ASEPA_SEARCH_FIELDS });
  const { pageIndex, pageSize, offset } = filters;

  // The API cannot filter permits, so a filter loads every record once.
  const { isLoading, ...table } = useFilteredList<any>(useGetBasepa, {
    pageIndex,
    pageSize,
    keep: filters.keep,
    isFiltering: filters.hasStatus || filters.hasSearch,
  });

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }: any) => {
          const serialNumber = offset + row.index + 1;
          return <span className="font-bold uppercase">{serialNumber}</span>;
        },
        enableHiding: false,
      },
      {
        accessorKey: "applicantName",
        header: "Applicant Name ",
      },
      {
        accessorKey: "contactPerson",
        header: "Contact Person",
      },
      {
        accessorKey: "phone",
        header: "Phone",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "permitType",
        header: "Permit Type",
      },
      {
        accessorKey: "wasteSource",
        header: "Waste Source",
      },
      {
        accessorKey: "disposalFrequency",
        header: "Disposal Frequency",
      },
      {
        accessorKey: "facilityName",
        header: "Facility Name",
      },
      {
        accessorKey: "hasEnvironmentalAudit",
        header: "Environmental Audit",
      },
      {
        accessorKey: "operationalLicenseNumber",
        header: "License Number",
      },
      {
        accessorKey: "isPayed",
        header: "Payment Made",
      },
      {
        accessorKey: "applicationDate",
        header: "Application Date",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusText status={row.original.status} />,
      },
      {
        header: "...",
        id: "action",
        cell: ({ row }) => (
          <ApplicationActions
            status={row.original.status}
            payment={row.original.payment}
          />
        ),
      },
    ],
    [offset],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">ASEPA</h2>
          </div>
          {/* 
          <div className="flex gap-3">
            <Button
              type="button"
              className="group flex items-center gap-2 active:bg-blue-200"
              onClick={() => onModalOpen(EntityType.MDA)}
              variant="outline"
              size="lg"
              label="New MDA"
              icon={CirclePlus}
            />
          </div> */}
        </section>
        <DataTableSSR
          data={table.rows}
          pageCount={table.pageCount}
          totalRecords={table.totalRecords}
          columns={columns}
          isLoading={isLoading}
          pagination={filters.pagination}
          setPagination={filters.setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
          setSearchText={filters.setSearch}
          searchPlaceholder="Search applicant, facility or reference"
          toolbar={
            <StatusFilter
              value={filters.status}
              onChange={filters.setStatus}
              options={REVIEW_STATUSES}
            />
          }
        />
      </section>
    </div>
  );
};

export default UserBasepaTable;
