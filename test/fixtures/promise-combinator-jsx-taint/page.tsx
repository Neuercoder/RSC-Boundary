import Client from "./Client";

export default async function Page() {
  const value = process.env.PRIVATE_VALUE;
  const stored = [<span>{value}</span>];
  const method = "all";
  const custom = { all: (input: unknown) => input };
  return <>
    <Client
      all={await Promise.all([<span>{value}</span>])}
      settled={await Promise.allSettled([<span>{value}</span>])}
      race={await Promise.race([<span>{value}</span>])}
      any={await Promise.any([<span>{value}</span>])}
      bracket={await Promise["all"]([<span>{value}</span>])}
      parenthesized={await ((Promise)["race"])(([<span>{value}</span>]))}
      nested={await Promise.all([[{ child: <span>{value}</span> }]])}
      literalSpread={await Promise.all([...[<span>{value}</span>]])}
      attribute={await Promise.all([<span title={value} />])}
      multiple={await Promise.all([<span>{value}</span>, <i>{value}</i>])}
      publicValue={await Promise.all([<span>public</span>])}
      callback={await Promise.all([() => <span>{value}</span>])}
      stored={await Promise.all(stored)}
      dynamic={await Promise[method]([<span>{value}</span>])}
      custom={await custom.all([<span>{value}</span>])}
      ignored={await Promise.all([], [<span>{value}</span>])}
      spread={await Promise.all(...[[<span>{value}</span>]])}
      missing={await Promise.all()}
      nonArray={await Promise.all({ child: <span>{value}</span> })}
      rejected={await Promise.reject([<span>{value}</span>])}
    />
    <Client {...await Promise.all([{ child: <span>{value}</span> }])} />
    <Client>{await Promise.allSettled([<span>{value}</span>])}</Client>
  </>;
}
