type LucroResultadoProps = {
  title: string;
  value: string;
};



export function LucroResultado(props: LucroResultadoProps) {
  return (
    <div className="flex flex-1 justify-start gap-1 h-full bg-gradient-to-r from-zinc-100 to-zinc-100 border-1 rounded-md overflow-clip items-center">

      <span className="w-fit h-full wrap-break-word content-center text-lg text-zinc-900 font-stretch-condensed pl-2">
        {props.title}
      </span>

      <div className="flex-1 h-full w-full bg-gradient-to-r from-zinc-100 to-zinc-200 px-1 content-center">

        <span className="font-semibold text-lg text-emerald-700">
          {props.value}
        </span>

      </div>

    </div>
  );
}
