import * as React from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

export interface ResponsiveTableColumn<T> {
    header: string;
    accessor: keyof T | ((row: T) => React.ReactNode);
    className?: string;
    mobileLabel?: string; // Label to show in mobile card view
}

interface ResponsiveTableProps<T> {
    data: T[];
    columns: ResponsiveTableColumn<T>[];
    onRowClick?: (row: T) => void;
    className?: string;
    emptyMessage?: string;
    renderMobileCard?: (row: T, index: number) => React.ReactNode;
}

export function ResponsiveTable<T extends { id?: string | number }>({
    data,
    columns,
    onRowClick,
    className,
    emptyMessage = "No data available",
    renderMobileCard,
}: ResponsiveTableProps<T>) {
    const isMobile = useIsMobile();

    const getCellValue = (row: T, column: ResponsiveTableColumn<T>) => {
        if (typeof column.accessor === "function") {
            return column.accessor(row);
        }
        return row[column.accessor] as React.ReactNode;
    };

    // Mobile card view
    if (isMobile) {
        if (renderMobileCard) {
            return (
                <div className="space-y-3">
                    {data.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">{emptyMessage}</p>
                    ) : (
                        data.map((row, index) => renderMobileCard(row, index))
                    )}
                </div>
            );
        }

        return (
            <div className="space-y-3">
                {data.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">{emptyMessage}</p>
                ) : (
                    data.map((row, index) => (
                        <Card
                            key={row.id || index}
                            className={cn(
                                "hover:shadow-md transition-shadow",
                                onRowClick && "cursor-pointer active:scale-[0.98]"
                            )}
                            onClick={() => onRowClick?.(row)}
                        >
                            <CardContent className="p-4 space-y-2">
                                {columns.map((column, colIndex) => {
                                    const value = getCellValue(row, column);
                                    if (!value) return null;

                                    return (
                                        <div key={colIndex} className="flex justify-between items-center">
                                            <span className="text-sm font-medium text-muted-foreground">
                                                {column.mobileLabel || column.header}:
                                            </span>
                                            <span className={cn("text-sm", column.className)}>
                                                {value}
                                            </span>
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        );
    }

    // Desktop table view
    return (
        <div className={cn("overflow-x-auto", className)}>
            <Table>
                <TableHeader>
                    <TableRow>
                        {columns.map((column, index) => (
                            <TableHead key={index} className={column.className}>
                                {column.header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="text-center py-8 text-muted-foreground">
                                {emptyMessage}
                            </TableCell>
                        </TableRow>
                    ) : (
                        data.map((row, rowIndex) => (
                            <TableRow
                                key={row.id || rowIndex}
                                className={cn(
                                    onRowClick && "cursor-pointer hover:bg-muted/50"
                                )}
                                onClick={() => onRowClick?.(row)}
                            >
                                {columns.map((column, colIndex) => (
                                    <TableCell key={colIndex} className={column.className}>
                                        {getCellValue(row, column)}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
