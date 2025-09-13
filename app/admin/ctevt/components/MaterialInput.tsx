

'use client';

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

interface MaterialInputProps {
    label: string;
    id: string;
    nameValue?: string;
    linkValue: string;
    isComingSoon: boolean;
    statusText: string;
    onNameChange?: (id: string, value: string) => void;
    onLinkChange: (id: string, value: string) => void;
    onSwitchChange: (id: string, checked: boolean) => void;
    onStatusTextChange: (id: string, text: string) => void;
    onDelete?: (id: string) => void;
}

export function MaterialInput({ 
    label, 
    id, 
    nameValue, 
    linkValue, 
    isComingSoon, 
    statusText,
    onNameChange, 
    onLinkChange, 
    onSwitchChange,
    onStatusTextChange,
    onDelete 
}: MaterialInputProps) {
    return (
        <div className="space-y-2 p-4 border rounded-lg bg-secondary/30 relative">
            <Label htmlFor={id} className="text-base">{label}</Label>
            
            {onDelete && (
                <div className="absolute top-2 right-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDelete(id)}>
                        <Trash2 className="h-4 w-4"/>
                    </Button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {onNameChange && nameValue !== undefined ? (
                    <div className="space-y-1">
                        <Label htmlFor={`${id}-name`} className="text-xs text-muted-foreground">Display Name</Label>
                        <Input
                            id={`${id}-name`}
                            placeholder="e.g., Official Syllabus"
                            value={nameValue}
                            onChange={(e) => onNameChange(id, e.target.value)}
                            className="flex-grow"
                        />
                    </div>
                ) : <div className="hidden md:block"></div>}
                <div className="space-y-1">
                    <Label htmlFor={`${id}-link`} className="text-xs text-muted-foreground">Download Link</Label>
                     <Input
                        id={`${id}-link`}
                        placeholder="Enter Google Drive link here"
                        value={linkValue}
                        onChange={(e) => onLinkChange(id, e.target.value)}
                        disabled={isComingSoon}
                        className="flex-grow"
                    />
                </div>
            </div>

            <div className="space-y-2 pt-2">
                <div className="flex items-center space-x-2">
                    <Switch
                        id={`${id}-switch`}
                        checked={isComingSoon}
                        onCheckedChange={(checked) => onSwitchChange(id, checked)}
                    />
                    <Label htmlFor={`${id}-switch`} className="text-sm font-normal text-muted-foreground">
                        Mark as unavailable
                    </Label>
                </div>
                {isComingSoon && (
                     <div className="pl-8 space-y-1">
                        <Label htmlFor={`${id}-status`} className="text-xs text-muted-foreground">Custom Status Text</Label>
                        <Input
                            id={`${id}-status`}
                            placeholder="e.g., Coming Soon, Not Available"
                            value={statusText}
                            onChange={(e) => onStatusTextChange(id, e.target.value)}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
