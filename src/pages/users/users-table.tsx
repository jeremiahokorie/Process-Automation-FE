import useGetUsers from "@/api/users/use-get-users";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";

const UsersTable = () => {
  const { data, isLoading } = useGetUsers();
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }: any) => {
          const serialNumber = row.index + 1;
          return <span className="font-bold uppercase">{serialNumber}</span>;
        },
        enableHiding: false,
      },
      {
        accessorKey: "firstName",
        header: "First Name ",
      },
      {
        accessorKey: "lastName",
        header: "Last Name",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "phoneNumber",
        header: "Phone Number",
      },
      {
        accessorKey: "address",
        header: "Address",
      },
    ],
    [],
  );

  return (
    <div>
      <section className="my-5 flex justify-between">
        <div>
          <h2 className="text-2xl font-semibold">
            Manage All Registered Users
          </h2>
        </div>
      </section>
      <div>
        <DataTableSSR
          data={data || []}
          totalRecords={100}
          pageCount={12}
          columns={columns}
          isLoading={isLoading}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      </div>
    </div>
  );
};

export default UsersTable;
