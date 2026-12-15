import { ArrowLeft, Plus } from "lucide-react";
import Description from "./description";
import Heading from "./heading";
import { Button } from "@/components/ui/button";
import { Link } from "@inertiajs/react";
import { ReactNode } from "react";
type BaseHeaderProps = {
    title: string;
    description: string;
};

type WithoutBtnProps = {
    withBtn?: false;
    customBtn?: ReactNode | null;
    btnType?: never;
    btnText?: never;
    href?: never;
};

type WithBtnProps = {
    withBtn: true;
    customBtn?: never;
    btnType?: "add" | "back";
    btnText: string;
    href: string;
};

export type HeaderProps = BaseHeaderProps & (WithoutBtnProps | WithBtnProps);

export default function Header({
    description,
    title,
    withBtn,
    btnText,
    btnType = "add",
    href,
    customBtn = null,
}: HeaderProps) {
    const isAddButton = btnType === "add";
    return (
        <header className="flex flex-col gap-6 md:flex-row">
            <div className="flex flex-1 flex-col gap-1">
                <Heading>{title}</Heading>
                <Description>{description}</Description>
            </div>

            {withBtn ? (
                <div className="flex-0">
                    <Link href={href}>
                        <Button
                            type="button"
                            variant={isAddButton ? "outline" : "default"}
                            size="lg"
                        >
                            {isAddButton ? <Plus /> : <ArrowLeft />}
                            {btnText}
                        </Button>
                    </Link>
                </div>
            ) : (
                customBtn
            )}
        </header>
    );
}
