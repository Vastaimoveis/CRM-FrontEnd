
interface Props {
    title: string;
    value: number | string;

    variant?: string;
}


export default function HomeStatCard({
    title,
    value,
    variant = "bg-"
}: Props) {

    return (

        <article
            className={`
                flex w-50 items-center 
                rounded-xl border border-[#E2E8F0]
                p-5 shadow-md
            `}
        >

            <div className="min-w-0">

                <strong className="block text-3xl font-bold text-slate-950">
                    {value}
                </strong>

                <div className={`py-0.5 w-20 ${variant}`}></div>

                <p className="font-bold text-black">
                    {title}
                </p>

            </div>

        </article>

    );
}