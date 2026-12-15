import { AddressMap } from "@/components/app/address-map";
import InputContainer from "@/components/app/input-container";
import InputError from "@/components/app/input-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DraftUserAddress } from "@/types/client/addresses";
import { useFormContext, useFormState, useWatch } from "react-hook-form";

export default function CommonAddressForm() {
    const { control, register, setValue } = useFormContext<DraftUserAddress>();
    const { errors } = useFormState({ control });

    const { lat: currentLat = 0, lng: currentLng = 0 } = useWatch({ control });

    const handleLocationChange = (lat: number, lng: number) => {
        setValue("lat", lat, { shouldValidate: true });
        setValue("lng", lng, { shouldValidate: true });
    };

    return (
        <>
            <InputContainer>
                <Label htmlFor="name">Nombre de la ubicación *</Label>
                <Input
                    id="name"
                    placeholder="Ej. Casa, Trabajo, Depa 302"
                    {...register("name", {
                        required: "El nombre es obligatorio",
                    })}
                />

                <InputError message={errors.name?.message} />
            </InputContainer>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="street">Calle *</Label>
                    <Input
                        id="street"
                        placeholder="Nombre de la calle o avenida"
                        {...register("street", {
                            required: "La calle es obligatoria",
                        })}
                    />

                    <InputError message={errors.street?.message} />
                </div>

                <InputContainer>
                    <Label htmlFor="number">Número exterior / int</Label>
                    <Input
                        id="number"
                        placeholder="Ej. 123-B"
                        {...register("number")}
                    />
                </InputContainer>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <InputContainer>
                    <Label htmlFor="colony">Colonia *</Label>
                    <Input
                        id="colony"
                        placeholder="Colonia o fraccionamiento"
                        {...register("colony", {
                            required: "La colonia es obligatoria",
                        })}
                    />

                    <InputError message={errors.colony?.message} />
                </InputContainer>

                <InputContainer>
                    <Label htmlFor="city">Ciudad / Municipio *</Label>
                    <Input
                        id="city"
                        placeholder="Ciudad"
                        {...register("city", {
                            required: "La ciudad es obligatoria",
                        })}
                    />

                    <InputError message={errors.city?.message} />
                </InputContainer>

                <InputContainer>
                    <Label htmlFor="zip">Código Postal</Label>
                    <Input id="zip" placeholder="C.P." {...register("zip")} />
                </InputContainer>
            </div>

            <InputContainer>
                <Label htmlFor="description">Referencias o indicaciones</Label>
                <Textarea
                    id="description"
                    placeholder="Ej. Fachada blanca con portón negro, timbre derecho."
                    rows={2}
                    {...register("description")}
                />
            </InputContainer>

            <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                    <Label className="text-sm font-semibold">
                        Arrastra el pin para fijar tu ubicación exacta:
                    </Label>
                    <span className="font-mono text-xs text-muted-foreground">
                        {currentLat.toFixed(4)}, {currentLng.toFixed(4)}
                    </span>
                </div>

                <AddressMap
                    lat={currentLat}
                    lng={currentLng}
                    onChange={handleLocationChange}
                />
            </div>
        </>
    );
}
