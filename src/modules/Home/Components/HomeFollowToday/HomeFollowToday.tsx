import { useFollowUp } from "@/app/providers/FollowUp/FollowUpProvider";

export default function HomeFollowToday() {

    const { todayCount } = useFollowUp();

    return (
        <section className="
            flex items-center w-50 justify-between gap-4
            rounded-xl border border-[#E2E8F0] shadow-md
        ">

            <div className="flex items-center gap-4 p-5">



                <div className="min-w-0">

                    <strong className="block text-3xl font-bold text-slate-950">
                        {todayCount}
                    </strong>

                    <div className={`py-0.5 w-20  bg-blue-500 `}></div>

                    <p className="font-bold text-black">
                        Follow-up de hoje
                    </p>


                </div>


            </div>



        </section>
    );
}