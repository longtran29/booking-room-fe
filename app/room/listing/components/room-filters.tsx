"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Search, DollarSign, Users } from "lucide-react";

export interface FilterState {
  searchQuery: string;
  minPrice: number;
  maxPrice: number;
  minCapacity: number;
  showAvailableOnly: boolean;
}

interface RoomFiltersProps {
  onFilterChange: (filters: FilterState) => void;
}

export function RoomFilters({ onFilterChange }: RoomFiltersProps) {
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: "",
    minPrice: 0,
    maxPrice: 500,
    minCapacity: 1,
    showAvailableOnly: true,
  });

  const handleFilterChange = (updates: Partial<FilterState>) => {
    const newFilters = { ...filters, ...updates };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Search */}
          <div className="space-y-2">
            <Label htmlFor="search" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Search Rooms
            </Label>
            <Input
              id="search"
              placeholder="Search by name or description..."
              value={filters.searchQuery}
              onChange={(e) => handleFilterChange({ searchQuery: e.target.value })}
            />
          </div>

          {/* Price Range */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Price Range (per slot)
            </Label>
            <div className="px-2">
              <Slider
                min={0}
                max={500}
                step={10}
                value={[filters.minPrice, filters.maxPrice]}
                onValueChange={([min, max]) =>
                  handleFilterChange({ minPrice: min, maxPrice: max })
                }
                className="w-full"
              />
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>${filters.minPrice}</span>
              <span>${filters.maxPrice}</span>
            </div>
          </div>

          {/* Capacity */}
          <div className="space-y-3">
            <Label htmlFor="capacity" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Minimum Capacity
            </Label>
            <Input
              id="capacity"
              type="number"
              min={1}
              value={filters.minCapacity}
              onChange={(e) =>
                handleFilterChange({ minCapacity: parseInt(e.target.value) || 1 })
              }
            />
          </div>

          {/* Available Only */}
          <div className="flex items-center justify-between">
            <Label htmlFor="available" className="cursor-pointer">
              Show Available Rooms Only
            </Label>
            <Switch
              id="available"
              checked={filters.showAvailableOnly}
              onCheckedChange={(checked) =>
                handleFilterChange({ showAvailableOnly: checked })
              }
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
